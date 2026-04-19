import { prisma } from '../index';

interface MatchPerformance {
  kills: number;
  deaths: number;
  damage: number;
  roundsPlayed: number;
  isWinner: boolean;
  isMvp?: boolean;
}

export class EloService {
  private static K_FACTOR = 32;
  private static WIN_ELO = 25;
  private static LOSS_ELO = -20;

  /**
   * Updates player stats and Elo after a match.
   */
  static async updatePlayerPerformance(discordId: string, performance: MatchPerformance) {
    const eloChange = performance.isWinner ? this.WIN_ELO : this.LOSS_ELO;

    try {
      await prisma.user.update({
        where: { discordId },
        data: {
          kills: { increment: performance.kills },
          deaths: { increment: performance.deaths },
          damage: { increment: performance.damage },
          roundsPlayed: { increment: performance.roundsPlayed },
          mvps: { increment: performance.isMvp ? 1 : 0 },
          elo: { increment: eloChange },
        },
      });

      console.log(`Updated user ${discordId}: K=${performance.kills}, D=${performance.deaths}, ADR=${(performance.damage / performance.roundsPlayed).toFixed(2)}, Elo Change=${eloChange}`);
    } catch (error) {
      console.error(`Failed to update user ${discordId} stats:`, error);
    }
  }

  /**
   * Placeholder for future complex Elo logic.
   * E = 1 / (1 + 10 ^ ((RatingB - RatingA) / 400))
   */
  static getExpectedOutcome(ratingA: number, ratingB: number): number {
    return 1 / (1 + Math.pow(10, (ratingB - ratingA) / 400));
  }
}
