using System.Diagnostics;
using QuePlan.Ranking.Domain;

namespace QuePlan.Ranking.Tests;

public class RankingCalculatorTests
{
    [Fact]
    public void Calcular_CasosDeReferencia_RetornaPuntajesBayesYNovedadExactos()
    {
        var ahora = DateTimeOffset.Parse("2026-12-20T12:00:00Z");
        var planes = new List<DatosPlanRanking>
        {
            new(Guid.NewGuid(), 5.0, 1, ahora.AddDays(-30)),
            new(Guid.NewGuid(), 4.6, 40, ahora.AddDays(-30)),
            new(Guid.NewGuid(), null, 0, ahora),
            new(Guid.NewGuid(), 3.0, 10, ahora.AddDays(-7)),
            new(Guid.NewGuid(), 4.0, 2, ahora.AddDays(-20))
        };

        var res = RankingCalculator.Calcular(5, 4.0, ahora, planes);

        Assert.Equal(4.1667, res[0].Puntaje);
        Assert.Equal(4.1667, res[0].Bayes);
        Assert.Equal(0, res[0].Novedad);

        Assert.Equal(4.5333, res[1].Puntaje);
        Assert.Equal(4.5333, res[1].Bayes);
        Assert.Equal(0, res[1].Novedad);

        Assert.Equal(4.5, res[2].Puntaje);
        Assert.Equal(4.0, res[2].Bayes);
        Assert.Equal(0.5, res[2].Novedad);

        Assert.Equal(3.5833, res[3].Puntaje);
        Assert.Equal(3.3333, res[3].Bayes);
        Assert.Equal(0.25, res[3].Novedad);

        Assert.Equal(4.0, res[4].Puntaje);
        Assert.Equal(4.0, res[4].Bayes);
        Assert.Equal(0, res[4].Novedad);
    }

    [Fact]
    public void Calcular_ListaVacia_RetornaListaVacia()
    {
        var res = RankingCalculator.Calcular(5, 4.0, DateTimeOffset.UtcNow, Array.Empty<DatosPlanRanking>());
        Assert.Empty(res);
    }

    [Fact]
    public void Calcular_MilPlanes_RespondeEnMenosDe100Ms()
    {
        var ahora = DateTimeOffset.UtcNow;
        var lote = Enumerable.Range(1, 1000)
            .Select(i => new DatosPlanRanking(Guid.NewGuid(), 4.2, i, ahora.AddHours(-i)))
            .ToList();

        var reloj = Stopwatch.StartNew();
        var res = RankingCalculator.Calcular(5, 4.0, ahora, lote);
        reloj.Stop();

        Assert.Equal(1000, res.Count);
        Assert.True(reloj.ElapsedMilliseconds < 100);
    }
}
