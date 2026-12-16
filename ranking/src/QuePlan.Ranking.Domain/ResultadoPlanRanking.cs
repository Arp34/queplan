namespace QuePlan.Ranking.Domain;

public record ResultadoPlanRanking(
    Guid Id,
    double Puntaje,
    double Bayes,
    double Novedad
);
