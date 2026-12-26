package com.boges.library_analyzer.algorithm.searching;

public class InterpolationSearch {
     public static int search(int [] data, int target) {
        int low = 0;
        int high = data.length - 1;
        while (low <= high && target >= data[low] && target <= data[high]) {
            if (data[low] == data[high]) {
                if (data[low] == target) {
                    return low;
                } else {
                    return -1;
                }
            }

            int mid = low + ((target - data[low]) * (high - low)) / (data[high] - data[low]);
            if (data[mid] == target) {
                return mid;
            } else if (data[mid] < target) {
                low = mid + 1;
            } else {
                high = mid - 1;
            }
        }
        return -1;
    }
}
