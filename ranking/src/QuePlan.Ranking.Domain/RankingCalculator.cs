namespace QuePlan.Ranking.Domain;

public static class RankingCalculator
{
    public static List<ResultadoPlanRanking> Calcular(
        double m,
        double c,
        DateTimeOffset ahora,
        IEnumerable<DatosPlanRanking> planes)
    {
        var resultados = new List<ResultadoPlanRanking>();

        foreach (var plan in planes)
        {
            double bayesSinRedondear;

            if (plan.Votos == 0 || plan.Promedio is null)
            {
                bayesSinRedondear = c;
            }
            else
            {
                double v = plan.Votos;
                double r = plan.Promedio.Value;
                bayesSinRedondear = (v / (v + m)) * r + (m / (v + m)) * c;
            }

            double diasDesdePublicacion = (ahora - plan.PublicadoEn).TotalHours / 24.0;
            double novedadSinRedondear = 0.5 * Math.Max(0.0, 1.0 - (diasDesdePublicacion / 14.0));

            double puntaje = Math.Round(bayesSinRedondear + novedadSinRedondear, 4, MidpointRounding.AwayFromZero);
            double bayes = Math.Round(bayesSinRedondear, 4, MidpointRounding.AwayFromZero);
            double novedad = Math.Round(novedadSinRedondear, 4, MidpointRounding.AwayFromZero);

            resultados.Add(new ResultadoPlanRanking(plan.Id, puntaje, bayes, novedad));
        }

        return resultados;
    }
}
