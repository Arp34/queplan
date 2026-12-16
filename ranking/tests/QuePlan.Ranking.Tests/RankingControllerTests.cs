using Microsoft.AspNetCore.Mvc;
using QuePlan.Ranking.Api.Controllers;
using QuePlan.Ranking.Api.Dtos;

namespace QuePlan.Ranking.Tests;

public class RankingControllerTests
{
    [Fact]
    public void CalcularRanking_ConCasosDeReferencia_RetornaPuntajesEsperados()
    {
        var controller = new RankingController();
        var ahora = DateTimeOffset.Parse("2026-12-20T12:00:00Z");

        var request = new RankingRequestDto
        {
            M = 5,
            C = 4.0,
            Ahora = ahora,
            Planes = new List<PlanEntradaDto>
            {
                new() { Id = Guid.NewGuid(), Promedio = 5.0, Votos = 1, PublicadoEn = ahora.AddDays(-30) },
                new() { Id = Guid.NewGuid(), Promedio = 4.6, Votos = 40, PublicadoEn = ahora.AddDays(-30) },
                new() { Id = Guid.NewGuid(), Promedio = null, Votos = 0, PublicadoEn = ahora },
                new() { Id = Guid.NewGuid(), Promedio = 3.0, Votos = 10, PublicadoEn = ahora.AddDays(-7) },
                new() { Id = Guid.NewGuid(), Promedio = 4.0, Votos = 2, PublicadoEn = ahora.AddDays(-20) }
            }
        };

        var actionResult = controller.CalcularRanking(request);

        var okResult = Assert.IsType<OkObjectResult>(actionResult.Result);
        var response = Assert.IsType<RankingResponseDto>(okResult.Value);
        Assert.Equal(5, response.Resultados.Count);
        Assert.Equal(4.1667, response.Resultados[0].Puntaje);
        Assert.Equal(4.5333, response.Resultados[1].Puntaje);
        Assert.Equal(4.5, response.Resultados[2].Puntaje);
        Assert.Equal(3.5833, response.Resultados[3].Puntaje);
        Assert.Equal(4.0, response.Resultados[4].Puntaje);
    }
}
