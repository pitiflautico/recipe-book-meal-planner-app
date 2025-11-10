import { Platform } from 'react-native';
import mobileAds, {
  BannerAd,
  BannerAdSize,
  TestIds,
  InterstitialAd,
  RewardedAd,
  AdEventType,
  RewardedAdEventType,
} from 'react-native-google-mobile-ads';

// Test IDs for development (replace with real IDs for production)
export const AD_UNIT_IDS = {
  banner: Platform.select({
    ios: TestIds.BANNER,
    android: TestIds.BANNER,
  }),
  interstitial: Platform.select({
    ios: TestIds.INTERSTITIAL,
    android: TestIds.INTERSTITIAL,
  }),
  rewarded: Platform.select({
    ios: TestIds.REWARDED,
    android: TestIds.REWARDED,
  }),
};

export class AdsManager {
  private static interstitialAd: InterstitialAd | null = null;
  private static rewardedAd: RewardedAd | null = null;
  private static isInitialized = false;

  static async initialize(): Promise<void> {
    if (this.isInitialized) return;

    try {
      await mobileAds().initialize();
      this.isInitialized = true;
      console.log('AdMob initialized successfully');
    } catch (error) {
      console.error('Error initializing AdMob:', error);
    }
  }

  static async loadInterstitial(): Promise<void> {
    if (!AD_UNIT_IDS.interstitial) return;

    try {
      this.interstitialAd = InterstitialAd.createForAdRequest(AD_UNIT_IDS.interstitial, {
        requestNonPersonalizedAdsOnly: true,
      });

      this.interstitialAd.addAdEventListener(AdEventType.LOADED, () => {
        console.log('Interstitial ad loaded');
      });

      this.interstitialAd.addAdEventListener(AdEventType.ERROR, error => {
        console.error('Interstitial ad error:', error);
      });

      await this.interstitialAd.load();
    } catch (error) {
      console.error('Error loading interstitial ad:', error);
    }
  }

  static async showInterstitial(): Promise<boolean> {
    if (!this.interstitialAd) {
      await this.loadInterstitial();
    }

    try {
      if (this.interstitialAd) {
        await this.interstitialAd.show();
        // Reload for next time
        setTimeout(() => this.loadInterstitial(), 1000);
        return true;
      }
      return false;
    } catch (error) {
      console.error('Error showing interstitial ad:', error);
      return false;
    }
  }

  static async loadRewarded(): Promise<void> {
    if (!AD_UNIT_IDS.rewarded) return;

    try {
      this.rewardedAd = RewardedAd.createForAdRequest(AD_UNIT_IDS.rewarded, {
        requestNonPersonalizedAdsOnly: true,
      });

      this.rewardedAd.addAdEventListener(RewardedAdEventType.LOADED, () => {
        console.log('Rewarded ad loaded');
      });

      this.rewardedAd.addAdEventListener(AdEventType.ERROR, error => {
        console.error('Rewarded ad error:', error);
      });

      await this.rewardedAd.load();
    } catch (error) {
      console.error('Error loading rewarded ad:', error);
    }
  }

  static async showRewarded(): Promise<{ watched: boolean; rewarded: boolean }> {
    if (!this.rewardedAd) {
      await this.loadRewarded();
    }

    return new Promise((resolve) => {
      if (!this.rewardedAd) {
        resolve({ watched: false, rewarded: false });
        return;
      }

      let rewarded = false;

      this.rewardedAd.addAdEventListener(RewardedAdEventType.EARNED_REWARD, reward => {
        console.log('User earned reward:', reward);
        rewarded = true;
      });

      this.rewardedAd.addAdEventListener(AdEventType.CLOSED, () => {
        resolve({ watched: true, rewarded });
        // Reload for next time
        setTimeout(() => this.loadRewarded(), 1000);
      });

      try {
        this.rewardedAd.show();
      } catch (error) {
        console.error('Error showing rewarded ad:', error);
        resolve({ watched: false, rewarded: false });
      }
    });
  }

  static isRewardedReady(): boolean {
    return this.rewardedAd !== null;
  }

  static isInterstitialReady(): boolean {
    return this.interstitialAd !== null;
  }
}
