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
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

@RestController
@RequestMapping("/api/v1/admin/users")
@lombok.RequiredArgsConstructor
@Transactional
public class AdminUserController {
    private final UserRepository users;
    private final RefreshTokenRepository sessions;
    private final BCryptPasswordEncoder encoder;

    record Create(@NotBlank @Size(max=100) String firstName,@NotBlank @Size(max=100) String lastName,
                  @NotBlank @Email @Size(max=254) String email,@NotBlank String temporaryPassword,@NotNull Role role) {}
    record Update(Role role,Boolean enabled) {}
    record Row(String userId,String firstName,String lastName,String email,Role role,boolean enabled) {
        Row(User u) { this("USR-"+u.getId(),u.getFirstName(),u.getLastName(),u.getEmail(),u.getRole(),u.isEnabled()); }
    }

    @GetMapping
    public PageResponse<Row> list(@RequestParam(required=false) Role role, @RequestParam(defaultValue="0") @Min(0) int page,
            @RequestParam(defaultValue="20") @Min(1) @Max(100) int size) {
        var p = PageResponse.request(page,size);
        return PageResponse.of((role==null ? users.findAll(p) : users.findByRole(role,p)).map(Row::new));
    }

    private void staff(Role role) {
        if (role==Role.CUSTOMER)
            throw new ApiException("ROLE_CHANGE_NOT_ALLOWED","Staff roles only",UNPROCESSABLE_ENTITY);
    }

    @PostMapping
    @ResponseStatus(CREATED)
    public Row create(@Valid @RequestBody Create input) {
        staff(input.role());
        AuthController.validate(input.temporaryPassword(),input.temporaryPassword());
        if (users.findByEmailIgnoreCase(input.email()).isPresent())
            throw new ApiException("EMAIL_ALREADY_EXISTS","Email already exists",CONFLICT);
        User user = new User();
        user.setFirstName(input.firstName());
        user.setLastName(input.lastName());
        user.setEmail(input.email().toLowerCase(java.util.Locale.ROOT));
        user.setPasswordHash(encoder.encode(input.temporaryPassword()));
        user.setRole(input.role());
        return new Row(users.save(user));
    }

    @PatchMapping("/USR-{id}")
    public Row update(Authentication auth,@PathVariable Long id,@RequestBody Update input) {
        if (id.toString().equals(auth.getName()))
            throw new ApiException("CANNOT_MODIFY_SELF","Cannot modify yourself",CONFLICT);
        User user = users.findById(id).orElseThrow(() -> new ApiException("USER_NOT_FOUND","User not found",NOT_FOUND));
        staff(user.getRole());
        if (input.role()!=null) {
            staff(input.role());
            user.setRole(input.role());
        }
        if (input.enabled()!=null) user.setEnabled(input.enabled());
        sessions.findByUserIdAndRevokedFalse(id).forEach(t -> t.setRevoked(true));
        return new Row(user);
    }
}
