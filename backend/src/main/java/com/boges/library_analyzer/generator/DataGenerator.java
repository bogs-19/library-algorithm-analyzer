package com.boges.library_analyzer.generator;

import org.springframework.stereotype.Component;
import java.util.Random;

@Component
public class DataGenerator {

    private static final int DATA_SIZE = 10_000;
    private static final int MIN_YEAR = 1990;
    private static final int MAX_YEAR = 2026;
    private static final long RANDOM_SEED = 42L;

    public int[] generatePublicationYears() {

        Random random = new Random(RANDOM_SEED);

        int[] publicationYears = new int[DATA_SIZE];

        for (int i = 0; i < publicationYears.length; i++) {

            publicationYears[i] = random.nextInt(
                    MAX_YEAR - MIN_YEAR + 1) + MIN_YEAR;

        }

        return publicationYears;
    }
}
