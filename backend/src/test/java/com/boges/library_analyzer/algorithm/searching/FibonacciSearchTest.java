package com.boges.library_analyzer.algorithm.searching;

import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class FibonacciSearchTest {

    @Test
    void testTargetFound() {
        int[] data = {1990, 1995, 2000, 2005, 2010};

        assertEquals(2, FibonachiSearch.search(data, 2000));
    }

    @Test
    void testTargetNotFound() {
        int[] data = {1990, 1995, 2000, 2005, 2010};

        assertEquals(-1, FibonachiSearch.search(data, 2003));
    }

    @Test
    void testEmptyArray() {
        int[] data = {};

        assertEquals(-1, FibonachiSearch.search(data, 2000));
    }

    @Test
    void testSingleElement() {
        int[] data = {2000};

        assertEquals(0, FibonachiSearch.search(data, 2000));
    }

    @Test
    void testDuplicateData() {
        int[] data = {1990, 2000, 2000, 2010, 2026};

        int index = FibonachiSearch.search(data, 2000);

        assertTrue(index >= 0 && index < data.length);
        assertEquals(2000, data[index]);
    }

    @Test
    void testAllElementsEqual() {
        int[] data = {2000, 2000, 2000};

        int index = FibonachiSearch.search(data, 2000);

        assertTrue(index >= 0 && index < data.length);
        assertEquals(2000, data[index]);
    }

    @Test
    void testMinimumTarget() {
        int[] data = {1990, 2000, 2010, 2026};

        assertEquals(0, FibonachiSearch.search(data, 1990));
    }

    @Test
    void testMaximumTarget() {
        int[] data = {1990, 2000, 2010, 2026};

        assertEquals(3, FibonachiSearch.search(data, 2026));
    }
}