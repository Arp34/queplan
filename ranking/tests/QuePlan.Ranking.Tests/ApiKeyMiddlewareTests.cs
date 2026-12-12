using System.Text.Json;
using Microsoft.AspNetCore.Http;
using QuePlan.Ranking.Api.Middleware;

namespace QuePlan.Ranking.Tests;

public class ApiKeyMiddlewareTests
{
    [Fact]
    public async Task InvokeAsync_HealthSinApiKey_DebePermitirPaso()
    {
        var siguienteLlamado = false;
        var middleware = new ApiKeyMiddleware(_ =>
        {
            siguienteLlamado = true;
            return Task.CompletedTask;
        });

        var context = new DefaultHttpContext();
        context.Request.Path = "/health";

        await middleware.InvokeAsync(context);

        Assert.True(siguienteLlamado);
    }

    [Fact]
    public async Task InvokeAsync_RankingSinApiKey_DebeRetornar401ConFormatoContrato()
    {
        Environment.SetEnvironmentVariable("RANKING_API_KEY", "clave-secreta-test");
        var middleware = new ApiKeyMiddleware(_ => Task.CompletedTask);

        var context = new DefaultHttpContext();
        context.Request.Path = "/ranking";
        context.Response.Body = new MemoryStream();

        await middleware.InvokeAsync(context);

        Assert.Equal(StatusCodes.Status401Unauthorized, context.Response.StatusCode);

        context.Response.Body.Seek(0, SeekOrigin.Begin);
        var body = await new StreamReader(context.Response.Body).ReadToEndAsync();
        using var json = JsonDocument.Parse(body);

        Assert.Equal(401, json.RootElement.GetProperty("statusCode").GetInt32());
        Assert.Equal("Unauthorized", json.RootElement.GetProperty("error").GetString());
        Assert.Equal("/ranking", json.RootElement.GetProperty("path").GetString());
        Assert.True(json.RootElement.TryGetProperty("timestamp", out _));
        Assert.Equal(JsonValueKind.Array, json.RootElement.GetProperty("message").ValueKind);
    }

    [Fact]
    public async Task InvokeAsync_RankingConApiKeyIncorrecta_DebeRetornar401()
    {
        Environment.SetEnvironmentVariable("RANKING_API_KEY", "clave-secreta-test");
        var middleware = new ApiKeyMiddleware(_ => Task.CompletedTask);

        var context = new DefaultHttpContext();
        context.Request.Path = "/ranking";
        context.Request.Headers["X-Api-Key"] = "clave-equivocada";
        context.Response.Body = new MemoryStream();

        await middleware.InvokeAsync(context);

        Assert.Equal(StatusCodes.Status401Unauthorized, context.Response.StatusCode);
    }

    [Fact]
    public async Task InvokeAsync_RankingConApiKeyValida_DebePermitirPaso()
    {
        Environment.SetEnvironmentVariable("RANKING_API_KEY", "clave-secreta-test");
        var siguienteLlamado = false;
        var middleware = new ApiKeyMiddleware(_ =>
        {
            siguienteLlamado = true;
            return Task.CompletedTask;
        });

        var context = new DefaultHttpContext();
        context.Request.Path = "/ranking";
        context.Request.Headers["X-Api-Key"] = "clave-secreta-test";

        await middleware.InvokeAsync(context);

        Assert.True(siguienteLlamado);
    }
}
