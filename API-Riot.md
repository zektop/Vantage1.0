## Production API access and Riot Sign On request — VANTAGE

Hello Riot Developer Relations,

I’m developing VANTAGE, an independent French-language mobile-first web companion with a Windows version for VALORANT players. The current prototype supports manual match logging, win rates by map, a self-reported rank, a local teammate list and a cosmetic wishlist. These entries stay on the user's device.

I would like to request a review for production API access and Riot Sign On. With explicit opt-in, I plan to let players import their own completed matches and review their performance by map over time. Would VAL-MATCH-V1 and the RSO identity endpoints be appropriate for this scope?

The planned integration would use the official sign-in flow in the system browser and keep application secrets on a backend, outside the web and desktop clients. Users would be able to disconnect and delete imported data. There would be no live scouting, store tracking, private API access or alternative skill rating.

I plan to keep the app free and may introduce clearly labeled contextual advertising after approval. No Riot account or gameplay data would be shared with advertisers. The current prototype contains only a simulated placement. Are there additional requirements for an ad-supported iOS release?

Source and prototype instructions: https://github.com/zektop/Vantage1.0/tree/feature/vantage-0.4

Could you confirm the review requirements and next steps for registering web and desktop clients?

Thank you,
zektop