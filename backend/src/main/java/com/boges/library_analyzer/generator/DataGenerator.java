package com.boges.library_analyzer.generator;

import org.springframework.stereotype.Component;

import java.util.Arrays;
import java.util.Random;

@Component
public class DataGenerator {

    private static final int DATA_SIZE = 10_000;
    private static final int MIN_YEAR = 1990;
    private static final int MAX_YEAR = 2026;
    private static final long RANDOM_SEED = 42L;

    // Menghasilkan 10.000 data tahun terbit buku
    public int[] generatePublicationYears() {

        Random random = new Random(RANDOM_SEED);
        int[] publicationYears = new int[DATA_SIZE];

        for (int i = 0; i < publicationYears.length; i++) {
            publicationYears[i] = random.nextInt(
                    MAX_YEAR - MIN_YEAR + 1) + MIN_YEAR;
        }

        return publicationYears;
    }

    // Mengambil sebagian data dari array utama
    public int[] getDataBySize(int[] data, int size) {

        if (size != 100 && size != 1000
                && size != 5000 && size != 10000) {

            throw new IllegalArgumentException(
                    "Ukuran data harus 100, 1000, 5000, atau 10000."
            );
        }

        if (size > data.length) {
            throw new IllegalArgumentException(
                    "Ukuran melebihi jumlah data yang tersedia."
            );
        }

        return Arrays.copyOf(data, size);
    }

    // Menghasilkan salinan data dengan kondisi asli
    public int[] getRandomData(int[] data) {
        return data.clone();
    }

    // Menghasilkan data terurut dari kecil ke besar
    public int[] getAscendingData(int[] data) {

        int[] result = data.clone();

        Arrays.sort(result);

        return result;
    }

    // Menghasilkan data terurut dari besar ke kecil
    public int[] getDescendingData(int[] data) {

        int[] result = getAscendingData(data);

        int left = 0;
        int right = result.length - 1;

        while (left < right) {

            int temp = result[left];
            result[left] = result[right];
            result[right] = temp;

            left++;
            right--;
        }

        return result;
    }
}