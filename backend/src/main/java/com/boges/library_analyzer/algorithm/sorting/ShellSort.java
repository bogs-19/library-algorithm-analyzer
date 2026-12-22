package com.boges.library_analyzer.algorithm.sorting;

public class ShellSort {

    public static void sort(int[] data) {

        int n = data.length;

        // Menentukan gap awal
        for (int gap = n / 2; gap > 0; gap /= 2) {

            // Melakukan insertion sort berdasarkan gap
            for (int i = gap; i < n; i++) {

                int temp = data[i];
                int j = i;

                while (j >= gap && data[j - gap] > temp) {

                    data[j] = data[j - gap];
                    j -= gap;
                }

                data[j] = temp;
            }
        }
    }
}
