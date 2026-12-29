import com.boges.library_analyzer.algorithm.searching.FibonachiSearch;
import com.boges.library_analyzer.algorithm.searching.InterpolationSearch;

import java.util.Arrays;
import java.util.Random;

public class ComparisonCounterTest {
    private static void check(boolean ok) {
        if (!ok) throw new AssertionError();
    }

    public static void main(String[] args) {
        int[] tiny = {3, 1, 2};
        var insertion = new ComparisonCounter();
        insertion.sort(tiny, 1);
        check(insertion.count() == 3 && Arrays.equals(tiny, new int[]{1, 2, 3}));
        var shell = new ComparisonCounter();
        shell.sort(new int[]{4, 3, 2, 1}, 2);
        check(shell.count() == 6);
        var fib = new ComparisonCounter();
        check(fib.fibonacci(tiny, 1) == 0 && fib.count() == 2);
        var interpolation = new ComparisonCounter();
        check(interpolation.interpolation(tiny, 2) == 1 && interpolation.count() == 3);

        var random = new Random(42);
        for (int size = 1; size <= 150; size++) {
            int[] data = random.ints(size, 1990, 2027).toArray();
            int[] sorted = data.clone();
            Arrays.sort(sorted);
            for (int gap : new int[]{1, size / 2}) {
                int[] copy = data.clone();
                new ComparisonCounter().sort(copy, gap);
                check(Arrays.equals(copy, sorted));
            }
            for (int year = 1989; year <= 2027; year++) {
                check(new ComparisonCounter().fibonacci(sorted, year) == FibonachiSearch.search(sorted, year));
                check(new ComparisonCounter().interpolation(sorted, year) == InterpolationSearch.search(sorted, year));
            }
        }
        System.out.println("ComparisonCounter OK");
    }
}
