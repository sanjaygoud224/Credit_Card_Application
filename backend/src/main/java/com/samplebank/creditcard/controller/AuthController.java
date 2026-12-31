package com.samplebank.creditcard.controller;

import com.samplebank.creditcard.entity.*;
import com.samplebank.creditcard.repository.*;
import com.samplebank.creditcard.dto.response.*;
import com.samplebank.creditcard.dto.request.*;
import com.samplebank.creditcard.exception.ApiException;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.core.Authentication;
import org.springframework.transaction.annotation.Transactional;
import static org.springframework.http.HttpStatus.*;
import com.samplebank.creditcard.security.JwtService;
import com.samplebank.creditcard.util.CryptoConverter;
import jakarta.servlet.http.HttpServletResponse;
import java.time.Instant;
import java.util.*;
import org.springframework.http.ResponseCookie;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.web.csrf.CsrfToken;

@RestController
@RequestMapping("/api/v1/auth")
@lombok.RequiredArgsConstructor
@Transactional
public class AuthController {
    private final UserRepository users;
    private final CustomerRepository customers;
    private final RefreshTokenRepository tokens;
    private final BCryptPasswordEncoder encoder;
    private final JwtService jwt;
    private final CryptoConverter crypto;
    @org.springframework.beans.factory.annotation.Value("${app.cookie.secure:true}")
    private boolean secure;

    @GetMapping("/csrf")
    public Map<String,String> csrf(CsrfToken token) {
        return Map.of("headerName",token.getHeaderName(),"token",token.getToken());
    }

    record Signup(@NotBlank @Size(max=100) String firstName,@NotBlank @Size(max=100) String lastName,
                  @NotBlank @Email @Size(max=254) String email,@NotBlank String password,@NotBlank String confirmPassword) {}
    record Change(@NotBlank String currentPassword,@NotBlank String newPassword,@NotBlank String confirmPassword) {}

    static void validate(String password,String confirmation) {
        if (!password.equals(confirmation) || password.getBytes(java.nio.charset.StandardCharsets.UTF_8).length>72
                || !password.matches("(?=.*[A-Z])(?=.*[a-z])(?=.*[0-9])(?=.*[^a-zA-Z0-9 ]).{8,}"))
            throw new ApiException("VALIDATION_FAILED","Check password strength and confirmation",BAD_REQUEST);
    }

    private UserResponse profile(User u) {
        String id = customers.findByUserId(u.getId()).map(c -> "CUS-"+c.getId()).orElse(null);
        return new UserResponse("USR-"+u.getId(),id,u.getFirstName(),u.getLastName(),u.getEmail(),u.getRole(),u.isEnabled());
    }

    @PostMapping("/register")
    @ResponseStatus(CREATED)
    public UserResponse register(@Valid @RequestBody Signup input) {
        validate(input.password(),input.confirmPassword());
        if (users.findByEmailIgnoreCase(input.email()).isPresent())
            throw new ApiException("EMAIL_ALREADY_EXISTS","Email already exists",CONFLICT);
        User user = new User();
        user.setEmail(input.email().toLowerCase(Locale.ROOT));
        user.setFirstName(input.firstName());
        user.setLastName(input.lastName());
        user.setPasswordHash(encoder.encode(input.password()));
        Customer customer = new Customer();
        customer.setUser(users.save(user));
        customers.save(customer);
        return profile(user);
    }

    private void cookies(HttpServletResponse response,String access,String refresh) {
        response.addHeader("Set-Cookie",ResponseCookie.from("accessToken",access).httpOnly(true).secure(secure)
                .sameSite("Lax").path("/api").maxAge(access.isEmpty()?0:900).build().toString());
        response.addHeader("Set-Cookie",ResponseCookie.from("refreshToken",refresh).httpOnly(true).secure(secure)
                .sameSite("Strict").path("/api/v1/auth").maxAge(refresh.isEmpty()?0:604800).build().toString());
    }

    private void issue(User user,HttpServletResponse response) {
        String raw = UUID.randomUUID().toString();
        RefreshToken session = new RefreshToken();
        session.setUser(user);
        session.setTokenHash(crypto.hash("session:"+raw));
        session.setExpiresAt(Instant.now().plusSeconds(604800));
        tokens.save(session);
        cookies(response,jwt.createAccessToken(user.getId(),user.getRole().name(),session.getId().toString()),raw);
    }

    private ApiException invalid() { return new ApiException("INVALID_CREDENTIALS","Invalid credentials",UNAUTHORIZED); }

    @PostMapping("/login")
    @Transactional(noRollbackFor=ApiException.class)
    public Map<String,Object> login(@Valid @RequestBody LoginRequest input,HttpServletResponse response) {
        User u = users.findByEmailIgnoreCase(input.email()).orElseThrow(this::invalid);
        if (!u.isEnabled()) throw new ApiException("ACCOUNT_DISABLED","Account disabled",FORBIDDEN);
        if (u.getLockedUntil()!=null && u.getLockedUntil().isAfter(Instant.now()))
            throw new ApiException("ACCOUNT_LOCKED","Account locked",LOCKED);
        if (!encoder.matches(input.password(),u.getPasswordHash())) {
            u.setFailedLogins(u.getFailedLogins()+1);
            if (u.getFailedLogins()>=5) {
                u.setLockedUntil(Instant.now().plusSeconds(900));
                u.setFailedLogins(0);
                throw new ApiException("ACCOUNT_LOCKED","Account locked",LOCKED);
            }
            throw invalid();
        }
        u.setFailedLogins(0);
        u.setLockedUntil(null);
        issue(u,response);
        return Map.of("userId","USR-"+u.getId(),"firstName",u.getFirstName(),"email",u.getEmail(),
                "role",u.getRole(),"expiresInSeconds",900);
    }

    @PostMapping("/refresh")
    public Map<String,Integer> refresh(@CookieValue(value="refreshToken",defaultValue="") String raw,HttpServletResponse response) {
        var old = tokens.findByTokenHashAndRevokedFalse(crypto.hash("session:"+raw))
                .filter(t -> t.getExpiresAt().isAfter(Instant.now()) && t.getUser().isEnabled())
                .orElseThrow(() -> new ApiException("REFRESH_TOKEN_INVALID","Invalid session",UNAUTHORIZED));
        old.setRevoked(true);
        issue(old.getUser(),response);
        return Map.of("expiresInSeconds",900);
    }

    @PostMapping("/logout")
    @ResponseStatus(NO_CONTENT)
    public void logout(@CookieValue(value="refreshToken",defaultValue="") String raw,HttpServletResponse response) {
        tokens.findByTokenHashAndRevokedFalse(crypto.hash("session:"+raw)).ifPresent(t -> t.setRevoked(true));
        cookies(response,"","");
    }

    @GetMapping("/me")
    public UserResponse me(Authentication auth) {
        return profile(users.findById(Long.valueOf(auth.getName())).orElseThrow(this::invalid));
    }

    @PutMapping("/password")
    @ResponseStatus(NO_CONTENT)
    public void password(Authentication auth,@Valid @RequestBody Change input,HttpServletResponse response) {
        User u = users.findById(Long.valueOf(auth.getName())).orElseThrow(this::invalid);
        if (!encoder.matches(input.currentPassword(),u.getPasswordHash()))
            throw new ApiException("CURRENT_PASSWORD_WRONG","Incorrect password",BAD_REQUEST);
        validate(input.newPassword(),input.confirmPassword());
        u.setPasswordHash(encoder.encode(input.newPassword()));
        tokens.findByUserIdAndRevokedFalse(u.getId()).forEach(t -> t.setRevoked(true));
        cookies(response,"","");
    }
}
