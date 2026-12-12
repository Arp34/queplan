namespace QuePlan.Ranking.Api.Dtos;

public record RankingRequestDto(
   double M, 
    double C,
    DateTimeOffset ahora,
    List<PlanEntradaDto> Planes
);