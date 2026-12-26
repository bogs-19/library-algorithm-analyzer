package com.boges.library_analyzer.algorithm.searching;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.Test;

public class InterpolationSearchTest {
    @Test
    void testTargetFound() {
        int[] data = {1990, 1995, 2000, 2005, 2010};

        assertEquals(2, InterpolationSearch.search(data, 2000));
    }

    @Test
    void testTargetNotFound() {
        int[] data = {1990, 1995, 2000, 2005, 2010};

        assertEquals(-1, InterpolationSearch.search(data, 2003));
    }

    @Test
    void testEmptyArray() {
        int[] data = {};

        assertEquals(-1, InterpolationSearch.search(data, 2000));
    }

    @Test
    void testSingleElement() {
        int[] data = {2000};

        assertEquals(0, InterpolationSearch.search(data, 2000));
    }

    @Test
    void testDuplicateData() {
        int[] data = {1990, 2000, 2000, 2010, 2026};

        int index = InterpolationSearch.search(data, 2000);

        assertTrue(index >= 0 && index < data.length);
        assertEquals(2000, data[index]);
    }

    @Test
    void testAllElementsEqual() {
        int[] data = {2000, 2000, 2000};

        int index = InterpolationSearch.search(data, 2000);

        assertTrue(index >= 0 && index < data.length);
        assertEquals(2000, data[index]);
    }

    @Test
    void testMinimumTarget() {
        int[] data = {1990, 2000, 2010, 2026};

        assertEquals(0, InterpolationSearch.search(data, 1990));
    }

    @Test
    void testMaximumTarget() {
        int[] data = {1990, 2000, 2010, 2026};

        assertEquals(3, InterpolationSearch.search(data, 2026));
    }
}
