package com.boges.library_analyzer.algorithm;

import static org.junit.jupiter.api.Assertions.assertArrayEquals;

import org.junit.jupiter.api.Test;

import com.boges.library_analyzer.algorithm.sorting.InsertionSort;

public class InsertionSortTest {
     @Test
    void testRandomData() {
        int[] data = {2020, 1990, 2010, 2005, 2026};
        int[] expected = {1990, 2005, 2010, 2020, 2026};

        InsertionSort.sort(data);

        assertArrayEquals(expected, data);
    }

    @Test
    void testAlreadySorted() {
        int[] data = {1990, 2000, 2010, 2026};
        int[] expected = {1990, 2000, 2010, 2026};

        InsertionSort.sort(data);

        assertArrayEquals(expected, data);
    }

    @Test
    void testReverseOrder() {
        int[] data = {2026, 2010, 2000, 1990};
        int[] expected = {1990, 2000, 2010, 2026};

        InsertionSort.sort(data);

        assertArrayEquals(expected, data);
    }

    @Test
    void testDuplicateData() {
        int[] data = {2000, 1990, 2000, 2026};
        int[] expected = {1990, 2000, 2000, 2026};

        InsertionSort.sort(data);

        assertArrayEquals(expected, data);
    }

    @Test
    void testEmptyArray() {
        int[] data = {};

        InsertionSort.sort(data);

        assertArrayEquals(new int[]{}, data);
    }

    @Test
    void testSingleElement() {
        int[] data = {2020};

        InsertionSort.sort(data);

        assertArrayEquals(new int[]{2020}, data);
    }
}
