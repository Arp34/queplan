namespace QuePlan.Ranking.Api.Dtos;

public record PlanResultadoDto(
    Guid Id,
    double Puntaje,
    double Bayes,
    double Novedad
);
    