package com.ecommerce.repository;

import com.ecommerce.model.User;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.jdbc.support.KeyHolder;
import org.springframework.stereotype.Repository;

import java.sql.PreparedStatement;
import java.sql.Statement;
import java.util.List;
import java.util.Optional;

@Repository
public class UserRepository {

    @Autowired
    private JdbcTemplate jdbc;

    private final RowMapper<User> mapper = (rs, row) -> {
        User u = new User();
        u.setId(rs.getLong("id"));
        u.setFirstName(rs.getString("first_name"));
        u.setLastName(rs.getString("last_name"));
        u.setEmail(rs.getString("email"));
        u.setPasswordHash(rs.getString("password_hash"));
        u.setProvider(rs.getString("provider"));
        u.setGoogleId(rs.getString("google_id"));
        u.setAvatar(rs.getString("avatar"));
        u.setCreatedAt(rs.getString("created_at"));
        return u;
    };

    public Optional<User> findByEmail(String email) {
        List<User> r = jdbc.query(
            "SELECT * FROM users WHERE email = ?", mapper, email
        );
        return r.isEmpty() ? Optional.empty() : Optional.of(r.get(0));
    }

    public Optional<User> findByGoogleId(String googleId) {
        List<User> r = jdbc.query(
            "SELECT * FROM users WHERE google_id = ?", mapper, googleId
        );
        return r.isEmpty() ? Optional.empty() : Optional.of(r.get(0));
    }

    public User save(User user) {
        KeyHolder keyHolder = new GeneratedKeyHolder();
        jdbc.update(con -> {
            PreparedStatement ps = con.prepareStatement(
                "INSERT INTO users (first_name, last_name, email, password_hash, provider, google_id, avatar) " +
                "VALUES (?, ?, ?, ?, ?, ?, ?)",
                Statement.RETURN_GENERATED_KEYS
            );
            ps.setString(1, user.getFirstName());
            ps.setString(2, user.getLastName());
            ps.setString(3, user.getEmail());
            ps.setString(4, user.getPasswordHash());
            ps.setString(5, user.getProvider());
            ps.setString(6, user.getGoogleId());
            ps.setString(7, user.getAvatar());
            return ps;
        }, keyHolder);

        Number key = keyHolder.getKey();
        if (key != null) user.setId(key.longValue());
        return user;
    }
}
