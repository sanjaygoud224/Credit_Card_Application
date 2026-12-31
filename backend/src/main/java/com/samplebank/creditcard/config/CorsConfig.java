package com.samplebank.creditcard.config;
import org.springframework.context.annotation.Configuration; import org.springframework.web.servlet.config.annotation.*;
@Configuration public class CorsConfig implements WebMvcConfigurer { @Override public void addCorsMappings(CorsRegistry r){r.addMapping("/**").allowedOrigins("http://localhost:3000").allowedMethods("GET","POST","PUT","PATCH","DELETE","OPTIONS").allowCredentials(true);}}
