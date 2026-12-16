using Microsoft.AspNetCore.Mvc;
using QuePlan.Ranking.Api.Controllers;
using QuePlan.Ranking.Api.Dtos;

namespace QuePlan.Ranking.Tests;

public class RankingControllerTests
{
    [Fact]
    public void CalcularRanking_DebeRetornarLos5CasosDeReferenciaExactos()
    {
        var controller = new RankingController();
        var request = new RankingRequestDto
        {
            M = 5,
            C = 4.0,
            Ahora = DateTimeOffset.UtcNow,
            Planes = new List<PlanEntradaDto>()
        };

        var actionResult = controller.CalcularRanking(request);

        var okResult = Assert.IsType<OkObjectResult>(actionResult.Result);
        var response = Assert.IsType<RankingResponseDto>(okResult.Value);
        Assert.Equal(5, response.Resultados.Count);

        Assert.Equal(Guid.Parse("0a000000-0000-4000-8000-00000000000a"), response.Resultados[0].Id);
        Assert.Equal(4.1667, response.Resultados[0].Puntaje);
        Assert.Equal(4.1667, response.Resultados[0].Bayes);
        Assert.Equal(0, response.Resultados[0].Novedad);

        Assert.Equal(Guid.Parse("0b000000-0000-4000-8000-00000000000b"), response.Resultados[1].Id);
        Assert.Equal(4.5333, response.Resultados[1].Puntaje);
        Assert.Equal(4.5333, response.Resultados[1].Bayes);
        Assert.Equal(0, response.Resultados[1].Novedad);

        Assert.Equal(Guid.Parse("0c000000-0000-4000-8000-00000000000c"), response.Resultados[2].Id);
        Assert.Equal(4.5, response.Resultados[2].Puntaje);
        Assert.Equal(4.0, response.Resultados[2].Bayes);
        Assert.Equal(0.5, response.Resultados[2].Novedad);

        Assert.Equal(Guid.Parse("0d000000-0000-4000-8000-00000000000d"), response.Resultados[3].Id);
        Assert.Equal(3.5833, response.Resultados[3].Puntaje);
        Assert.Equal(3.3333, response.Resultados[3].Bayes);
        Assert.Equal(0.25, response.Resultados[3].Novedad);

        Assert.Equal(Guid.Parse("0e000000-0000-4000-8000-00000000000e"), response.Resultados[4].Id);
        Assert.Equal(4.0, response.Resultados[4].Puntaje);
        Assert.Equal(4.0, response.Resultados[4].Bayes);
        Assert.Equal(0, response.Resultados[4].Novedad);
    }
}
