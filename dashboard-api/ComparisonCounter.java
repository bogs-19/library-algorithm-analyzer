/**
 * Replay the original algorithms outside the timed region. Count element
 * comparisons, including the last false test, but never index/bounds checks.
 */
final class ComparisonCounter {
    private long count;

    long count() {
        return count;
    }

    private boolean less(int a, int b) {
        count++;
        return a < b;
    }

    private boolean equal(int a, int b) {
        count++;
        return a == b;
    }

    // A single gap of 1 is insertion sort. Shell sort halves its initial gap.
    void sort(int[] data, int initialGap) {
        for (int gap = initialGap; gap > 0; gap /= 2) {
            for (int i = gap; i < data.length; i++) {
                int key = data[i];
                int j = i;
                while (j >= gap && less(key, data[j - gap])) {
                    data[j] = data[j - gap];
                    j -= gap;
                }
                data[j] = key;
            }
        }
    }

    int fibonacci(int[] data, int target) {
        int small = 0, large = 1, fib = 1;
        while (fib < data.length) {
            small = large;
            large = fib;
            fib = small + large;
        }
        int offset = -1;
        while (fib > 1) {
            int i = Math.min(offset + small, data.length - 1);
            if (less(data[i], target)) {
                fib = large;
                large = small;
                small = fib - large;
                offset = i;
            } else if (less(target, data[i])) {
                fib = small;
                large -= small;
                small = fib - large;
            } else {
                return i;
            }
        }
        return large == 1 && offset + 1 < data.length && equal(data[offset + 1], target)
                ? offset + 1 : -1;
    }

    int interpolation(int[] data, int target) {
        int low = 0, high = data.length - 1;
        // Include both range checks against the target, respecting short-circuiting.
        while (low <= high && !less(target, data[low]) && !less(data[high], target)) {
            if (data[low] == data[high]) {
                return equal(data[low], target) ? low : -1;
            }
            int mid = low + (target - data[low]) * (high - low) / (data[high] - data[low]);
            if (equal(data[mid], target)) return mid;
            if (less(data[mid], target)) low = mid + 1;
            else high = mid - 1;
        }
        return -1;
    }
}
