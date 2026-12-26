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
    @Test
    void testDataBySize() {

        DataGenerator generator = new DataGenerator();
        int[] data = generator.generatePublicationYears();

        int[] sizes = {100, 1000, 5000, 10000};

        for (int size : sizes) {

            int[] result = generator.getDataBySize(data, size);

            assertEquals(size, result.length);
            assertArrayEquals(Arrays.copyOf(data, size), result);
            assertNotSame(data, result);
        }
    }

    @Test
    void testRandomData() {

        DataGenerator generator = new DataGenerator();
        int[] data = generator.generatePublicationYears();

        int[] result = generator.getRandomData(data);

        assertArrayEquals(data, result);
        assertNotSame(data, result);
    }

    @Test
    void testAscendingData() {

        DataGenerator generator = new DataGenerator();

        int[] data = {2020, 1995, 2010, 1990, 2020};
        int[] expected = {1990, 1995, 2010, 2020, 2020};

        int[] result = generator.getAscendingData(data);

        assertArrayEquals(expected, result);
    }

    @Test
    void testDescendingData() {

        DataGenerator generator = new DataGenerator();

        int[] data = {2020, 1995, 2010, 1990, 2020};
        int[] expected = {2020, 2020, 2010, 1995, 1990};

        int[] result = generator.getDescendingData(data);

        assertArrayEquals(expected, result);
    }

    @Test
    void testOriginalDataUnchanged() {

        DataGenerator generator = new DataGenerator();

        int[] data = generator.generatePublicationYears();
        int[] original = data.clone();

        generator.getAscendingData(data);
        generator.getDescendingData(data);

        assertArrayEquals(original, data);
    }

    @Test
    void testInvalidDataSize() {

        DataGenerator generator = new DataGenerator();
        int[] data = generator.generatePublicationYears();

        assertThrows(IllegalArgumentException.class,
                () -> generator.getDataBySize(data, 500));

        assertThrows(IllegalArgumentException.class,
                () -> generator.getDataBySize(data, -1));

        assertThrows(IllegalArgumentException.class,
                () -> generator.getDataBySize(new int[50], 100));
    }
}
