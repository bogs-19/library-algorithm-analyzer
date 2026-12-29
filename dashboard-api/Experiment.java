import com.boges.library_analyzer.algorithm.searching.FibonachiSearch;
import com.boges.library_analyzer.algorithm.searching.InterpolationSearch;
import com.boges.library_analyzer.algorithm.sorting.InsertionSort;
import com.boges.library_analyzer.algorithm.sorting.ShellSort;

import java.util.Arrays;
import java.util.Random;
import java.util.StringJoiner;
import java.util.function.Consumer;

final class Experiment {
    static final int RUNS = 5;
    private static final int[] SIZES = {100, 1000, 5000, 10000};
    private static final int[] YEARS = generateYears();

    private static int[] generateYears() {
        Random random = new Random(42);
        int[] years = new int[10000];
        for (int i = 0; i < years.length; i++) years[i] = 1990 + random.nextInt(37);
        return years;
    }

    private record Measurement(int size, String algorithm, String scenario, Integer target,
                               Integer index, long[] elapsed, long comparisons) {
        String json() {
            double average = Arrays.stream(elapsed).average().orElseThrow();
            return """
                    {"size":%d,"algorithm":"%s","scenario":"%s","target":%s,"index":%s,                    "ns":%s,"samples":%s,"comparisons":%d}""".formatted(
                    size, algorithm, scenario, target, index, average, Arrays.toString(elapsed), comparisons);
        }
    }

    private static String measureSort(int[] input, int[] expected, String condition, boolean shell) {
        Consumer<int[]> sort = shell ? ShellSort::sort : InsertionSort::sort;
        int[] replay = input.clone();
        ComparisonCounter counter = new ComparisonCounter();
        counter.sort(replay, shell ? input.length / 2 : 1);
        if (!Arrays.equals(expected, replay)) throw new IllegalStateException();

        long[] elapsed = new long[RUNS];
        // First run warms the method. Cloning, validation and output are not timed.
        for (int i = -1; i < RUNS; i++) {
            int[] copy = input.clone();
            long start = System.nanoTime();
            sort.accept(copy);
            long time = System.nanoTime() - start;
            if (!Arrays.equals(expected, copy)) throw new IllegalStateException();
            if (i >= 0) elapsed[i] = time;
        }
        return new Measurement(input.length, shell ? "Shell Sort" : "Insertion Sort",
                condition, null, null, elapsed, counter.count()).json();
    }

    private interface Search {
        int find(int[] sorted, int target);
    }

    private static String measureSearch(int[] sorted, String position, int target, boolean fibonacci) {
        Search search = fibonacci ? FibonachiSearch::search : InterpolationSearch::search;
        ComparisonCounter counter = new ComparisonCounter();
        int index = fibonacci ? counter.fibonacci(sorted, target) : counter.interpolation(sorted, target);
        if (index == -1 ? Arrays.binarySearch(sorted, target) >= 0 : sorted[index] != target) {
            throw new IllegalStateException();
        }
        long[] elapsed = new long[RUNS];
        for (int i = -1; i < RUNS; i++) {
            long start = System.nanoTime();
            int found = search.find(sorted, target);
            long time = System.nanoTime() - start;
            if (found != index) throw new IllegalStateException();
            if (i >= 0) elapsed[i] = time;
        }
        return new Measurement(sorted.length, fibonacci ? "Fibonacci Search" : "Interpolation Search",
                position, target, index, elapsed, counter.count()).json();
    }

    private static void searchPair(StringJoiner rows, int[] sorted, String position, int target) {
        rows.add(measureSearch(sorted, position, target, true));
        rows.add(measureSearch(sorted, position, target, false));
    }

    private static String preview(int[] data) {
        return Arrays.toString(Arrays.copyOf(data, 20));
    }

    static String run(int limit, Integer target) {
        if (Arrays.binarySearch(SIZES, limit) < 0 || target != null && (target < 0 || target > 9999)) {
            throw new IllegalArgumentException();
        }
        var rows = new StringJoiner(",", "[", "]");
        var datasets = new StringJoiner(",", "[", "]");
        for (int size : SIZES) {
            if (size > limit) break;
            if (target != null && size != limit) continue;
            int[] random = Arrays.copyOf(YEARS, size);
            int[] ascending = random.clone();
            Arrays.sort(ascending);
            if (target != null) {
                searchPair(rows, ascending, "Manual", target);
                break;
            }
            int[] descending = new int[size];
            int[] counts = new int[37];
            for (int i = 0; i < size; i++) {
                descending[i] = ascending[size - 1 - i];
                counts[random[i] - 1990]++;
            }
            datasets.add("""
                    {"size":%d,"counts":%s,"min":%d,"max":%d,"Random":%s,"Ascending":%s,"Descending":%s}
                    """.formatted(size, Arrays.toString(counts), ascending[0], ascending[size - 1],
                                  preview(random), preview(ascending), preview(descending)));
            for (boolean shell : new boolean[]{false, true}) {
                rows.add(measureSort(random, ascending, "Random", shell));
                rows.add(measureSort(ascending, ascending, "Ascending", shell));
                rows.add(measureSort(descending, ascending, "Descending", shell));
            }
            searchPair(rows, ascending, "Awal", ascending[0]);
            searchPair(rows, ascending, "Tengah", ascending[size / 2]);
            searchPair(rows, ascending, "Akhir", ascending[size - 1]);
            searchPair(rows, ascending, "Tidak ditemukan", 2027);
        }
        return "{\"runs\":" + RUNS + ",\"datasets\":" + datasets + ",\"rows\":" + rows + "}";
    }
}
