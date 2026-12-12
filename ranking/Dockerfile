# Etapa 1: compilación (SDK .NET 10)
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src

COPY *.sln* ./
COPY src/QuePlan.Ranking.Api/QuePlan.Ranking.Api.csproj src/QuePlan.Ranking.Api/
COPY src/QuePlan.Ranking.Domain/QuePlan.Ranking.Domain.csproj src/QuePlan.Ranking.Domain/
COPY tests/QuePlan.Ranking.Tests/QuePlan.Ranking.Tests.csproj tests/QuePlan.Ranking.Tests/
RUN dotnet restore

COPY . .
RUN dotnet publish src/QuePlan.Ranking.Api/QuePlan.Ranking.Api.csproj -c Release -o /app/publish --no-restore

# Etapa 2: ejecución (Runtime ASP.NET Core 10)
FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS runtime
WORKDIR /app

RUN apt-get update && apt-get install -y --no-install-recommends curl && rm -rf /var/lib/apt/lists/*

ENV PORT=8080
COPY --from=build /app/publish .

USER $APP_UID
EXPOSE 8080

ENTRYPOINT ["dotnet", "QuePlan.Ranking.Api.dll"]
