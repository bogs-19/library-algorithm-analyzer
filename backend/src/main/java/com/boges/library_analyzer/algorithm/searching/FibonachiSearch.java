package com.boges.library_analyzer.algorithm.searching;

public class FibonachiSearch {
    public static int search(int[] data, int target) {
        int n = data.length;
        int fibMMm2 = 0;
        int fibMMm1 = 1;
        int fibM = fibMMm1 + fibMMm2;

        while (fibM < n) {
            fibMMm2 = fibMMm1;
            fibMMm1 = fibM;
            fibM = fibMMm1 + fibMMm2;
        }

        int offset = -1;

        while (fibM > 1) {
            int i = Math.min(offset + fibMMm2, n - 1);

            if (data[i] < target) {
                fibM = fibMMm1;
                fibMMm1 = fibMMm2;
                fibMMm2 = fibM - fibMMm1;
                offset = i;
            } else if (data[i] > target) {
                fibM = fibMMm2;
                fibMMm1 = fibMMm1 - fibMMm2;
                fibMMm2 = fibM - fibMMm1;
            } else {
                return i;
            };
        }

        if (fibMMm1 == 1 && offset + 1 < n && data[offset + 1] == target)
            return offset + 1;

        return -1;

    }
}
