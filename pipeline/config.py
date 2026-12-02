"""Channel-wide settings read by gen_tts.py and qa.py.

GROWTH MODE (user decision 2026-12-01): short videos until the account reaches 10,000 followers.
Creator Rewards (which needs videos > 60 s) also requires 10K followers + 100K views in 30 days,
so until then completion rate matters more than length.
When Metricool shows >= 10,000 followers (metric TKEV07), set MODE = "rewards" (62-72 s videos)."""
MODE = "growth"
DURATION = {"growth": (25.0, 40.0), "rewards": (62.0, 72.0)}[MODE]   # final video length in seconds
END_HOLD = 2.0
VO_TARGET = (DURATION[0] - END_HOLD + 0.5, DURATION[1] - END_HOLD - 0.5)  # voiceover length window
WORDS = {"growth": "≈ 75–105 spoken words", "rewards": "≈ 185–205 spoken words"}[MODE]
