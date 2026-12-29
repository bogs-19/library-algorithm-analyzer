import com.boges.library_analyzer.algorithm.searching.FibonachiSearch;
import com.boges.library_analyzer.algorithm.searching.InterpolationSearch;
import com.boges.library_analyzer.algorithm.sorting.InsertionSort;
import com.boges.library_analyzer.algorithm.sorting.ShellSort;
import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpServer;

import java.io.IOException;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.util.Arrays;
import java.util.Random;
import java.util.StringJoiner;
import java.util.function.Consumer;

public class DashboardApi {
    // Same seed, range and sequence as DataGenerator.generatePublicationYears().
    private static final int[] YEARS = new Random(42).ints(10_000, 1990, 2027).toArray();
    private static final int[] SIZES = {100, 1000, 2000, 3000, 4000, 5000, 6000, 7000, 8000, 9000, 10000};

    public static void main(String[] args) throws IOException {
        if (args.length == 1) {
            int limit = Integer.parseInt(args[0]);
            if (limit != 1000 && limit != 5000 && limit != 10000) {
                throw new IllegalArgumentException("Invalid analysis limit");
            }
            System.out.println(analyze(limit));
            return;
        }
        var server = HttpServer.create(new InetSocketAddress("127.0.0.1", 8081), 16);
        // Serialize requests so benchmark runs never compete with each other.
        server.createContext("/", DashboardApi::handle);
        server.start();
        System.out.println("AlgoLib API listening on 127.0.0.1:8081");
    }

    private static void handle(HttpExchange exchange) throws IOException {
        try (exchange) {
            var uri = exchange.getRequestURI();
            if (!uri.getPath().equals("/api/analyses")) {
                send(exchange, 404, "{\"error\":\"Rute tidak ditemukan\"}");
                return;
            }
            if (!exchange.getRequestMethod().equals("POST")) {
                exchange.getResponseHeaders().set("Allow", "POST");
                send(exchange, 405, "{\"error\":\"Gunakan POST\"}");
                return;
            }
            int limit = switch (uri.getQuery()) {
                case "limit=1000" -> 1000;
                case "limit=5000" -> 5000;
                case "limit=10000" -> 10000;
                case null, default -> 0;
            };
            if (limit == 0) {
                send(exchange, 400, "{\"error\":\"Pilih 1000, 5000, atau 10000 buku\"}");
                return;
            }
            try {
                send(exchange, 200, analyze(limit));
            } catch (IllegalStateException failure) {
                send(exchange, 500, "{\"error\":\"Hasil algoritma tidak valid\"}");
            }
        }
    }

    private static void send(HttpExchange exchange, int status, String json) throws IOException {
        byte[] bytes = json.getBytes(StandardCharsets.UTF_8);
        exchange.getResponseHeaders().set("Content-Type", "application/json; charset=utf-8");
        exchange.sendResponseHeaders(status, bytes.length);
        exchange.getResponseBody().write(bytes);
    }

    private static String analyze(int limit) {
        int[] counts = new int[37];
        for (int i = 0; i < limit; i++) counts[YEARS[i] - 1990]++;
        var rows = new StringJoiner(",", "[", "]");
        for (int size : SIZES) {
            if (size > limit) break;
            int[] original = Arrays.copyOf(YEARS, size);
            int[] sorted = original.clone();
            Arrays.sort(sorted);
            double[] times = {
                timeSort(original, sorted, InsertionSort::sort),
                timeSort(original, sorted, ShellSort::sort),
                timeSearch(sorted, FibonachiSearch::search),
                timeSearch(sorted, InterpolationSearch::search)
            };
            rows.add("{\"size\":" + size + ",\"times\":" + Arrays.toString(times) + "}");
        }
        return "{\"rows\":" + rows + ",\"counts\":" + Arrays.toString(counts) + "}";
    }

    private static double timeSort(int[] original, int[] expected, Consumer<int[]> sort) {
        long nanos = 0;
        for (int run = 0; run < 3; run++) {
            int[] copy = original.clone();
            long start = System.nanoTime();
            sort.accept(copy);
            nanos += System.nanoTime() - start;
            if (!Arrays.equals(copy, expected)) throw new IllegalStateException();
        }
        return nanos / 3e6;
    }

    interface Search {
        int find(int[] sorted, int target);
    }

    private static double timeSearch(int[] sorted, Search search) {
        int[] indices = new int[50_000];
        long start = System.nanoTime();
        for (int i = 0; i < indices.length; i++) {
            indices[i] = search.find(sorted, 1990 + i % 37);
        }
        long nanos = System.nanoTime() - start;
        for (int i = 0; i < indices.length; i++) {
            int year = 1990 + i % 37;
            int index = indices[i];
            if (index == -1 ? Arrays.binarySearch(sorted, year) >= 0
                    : index < 0 || index >= sorted.length || sorted[index] != year) {
                throw new IllegalStateException();
            }
        }
        return nanos / 1e6 / indices.length;
    }
}
