package com.boges.library_analyzer.generator;

import org.junit.jupiter.api.Test;

import java.util.Arrays;

import static org.junit.jupiter.api.Assertions.*;

class DataGeneratorTest {

    @Test
    void testGeneratePublicationYears() {

        DataGenerator generator = new DataGenerator();

        int[] data = generator.generatePublicationYears();

        // 1. Memastikan jumlah data 10.000
        assertEquals(10_000, data.length);

        // 2. Memastikan seluruh tahun berada pada rentang 1990-2026
        for (int year : data) {
            assertTrue(year >= 1990 && year <= 2026);
        }

        // 3. Memastikan hasil selalu sama dengan seed yang sama
        int[] secondData = generator.generatePublicationYears();

        assertArrayEquals(data, secondData);

        // 4. Memastikan terdapat data duplikat
        long uniqueCount = Arrays.stream(data).distinct().count();

        assertTrue(uniqueCount < data.length);

        System.out.println("Jumlah data: " + data.length);
        System.out.println("Data unik: " + uniqueCount);
        System.out.println("Jumlah duplikat: " + (data.length - uniqueCount));
        System.out.println("Contoh 10 data pertama: "
                + Arrays.toString(Arrays.copyOf(data, 10)));
    }
}
