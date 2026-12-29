import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpServer;

import java.io.IOException;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.util.regex.Pattern;

public class DashboardApi {
    private static final Pattern QUERY = Pattern.compile("limit=([0-9]{1,5})(?:&target=([0-9]{1,4}))?");

    public static void main(String[] args) throws IOException {
        if (args.length > 0) {
            Integer target = args.length > 1 ? Integer.valueOf(args[1]) : null;
            System.out.println(Experiment.run(Integer.parseInt(args[0]), target));
            return;
        }
        var server = HttpServer.create(new InetSocketAddress("127.0.0.1", 8091), 16);
        // Serialize requests so benchmark runs never compete with each other.
        server.createContext("/", DashboardApi::handle);
        server.start();
        System.out.println("AlgoLib API listening on 127.0.0.1:8091");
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
            var query = QUERY.matcher(uri.getQuery() == null ? "" : uri.getQuery());
            try {
                if (!query.matches()) throw new IllegalArgumentException();
                Integer target = query.group(2) == null ? null : Integer.valueOf(query.group(2));
                send(exchange, 200, Experiment.run(Integer.parseInt(query.group(1)), target));
            } catch (IllegalArgumentException invalid) {
                send(exchange, 400, "{\"error\":\"Ukuran data atau tahun tidak valid\"}");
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

}
