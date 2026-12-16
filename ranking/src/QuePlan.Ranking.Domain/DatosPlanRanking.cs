namespace QuePlan.Ranking.Domain;

public record DatosPlanRanking(
    Guid Id,
    double? Promedio,
    int Votos,
    DateTimeOffset PublicadoEn
);
