using System.Text.Json;

namespace QuePlan.Ranking.Api.Middleware;
public class ApiKeyMiddleware
{
    private readonly RequestDelegate _next;
    private const string ApiKeyHeaderName = "X-Api-Key";

    public ApiKeyMiddleware(RequestDelegate next)
    {
        _next = next;
    }
   public async Task InvokeAsync(HttpContext context)
    {
        // /health es la única ruta pública según el contrato
        if (context.Request.Path.Equals("/health", StringComparison.OrdinalIgnoreCase))
        {
            await _next(context);
            return;
        }

        var expectedApiKey = Environment.GetEnvironmentVariable("RANKING_API_KEY");

        if (string.IsNullOrWhiteSpace(expectedApiKey) ||
            !context.Request.Headers.TryGetValue(ApiKeyHeaderName, out var extractedApiKey) ||
            !string.Equals(expectedApiKey, extractedApiKey.ToString(), StringComparison.Ordinal))
        {
            context.Response.StatusCode = StatusCodes.Status401Unauthorized;
            context.Response.ContentType = "application/json";

            var errorResponse = new
            {
                statusCode = 401,
                error = "Unauthorized",
                message = new[] { "API key inválida o ausente" },
                path = context.Request.Path.Value ?? "/",
                timestamp = DateTime.UtcNow.ToString("yyyy-MM-ddTHH:mm:ss.fffZ")
            };

            await context.Response.WriteAsync(JsonSerializer.Serialize(errorResponse));
            return;
        }

        await _next(context);
    } 
}