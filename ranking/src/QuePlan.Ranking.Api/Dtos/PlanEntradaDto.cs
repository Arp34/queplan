namespace QuePlan.Ranking.Api.Dtos;

public record PlanEntradaDto(
    Guid Id,
    double? Promedio,
    int Votos,
    DateTimeOffset PublicadoEn
);