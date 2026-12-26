
package com.boges.library_analyzer.algorithm.sorting;

public class InsertionSort {

    public static void sort(int[] data) {
        int n = data.length;
        
        for (int i = 1; i < n; i++) {

            int key = data[i];
            int j = i - 1;

            // Menggeser elemen yang lebih besar ke kanan
            while (j >= 0 && data[j] > key) {

                data[j + 1] = data[j];
                j--;
            }

            // Menempatkan key pada posisi yang benar
            data[j + 1] = key;
        }
    }
}
