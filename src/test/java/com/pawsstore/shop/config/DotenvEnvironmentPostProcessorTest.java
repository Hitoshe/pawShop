package com.pawsstore.shop.config;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;

import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

class DotenvEnvironmentPostProcessorTest {

    @TempDir
    Path directory;

    @Test
    void readsValuesAndSkipsComments() throws Exception {
        Path env = directory.resolve(".env");
        Files.writeString(env, """
                # comment
                POSTGRES_HOST=localhost
                SECURITY_SECRET_KEY="abc"
                REDIS_PORT=6379
                """);

        Map<String, Object> values = DotenvEnvironmentPostProcessor.read(env);

        assertEquals("localhost", values.get("POSTGRES_HOST"));
        assertEquals("abc", values.get("SECURITY_SECRET_KEY"));
        assertEquals("6379", values.get("REDIS_PORT"));
        assertTrue(values.size() >= 3);
    }
}
