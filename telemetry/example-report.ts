export const EXAMPLE_REPORT = {
  "schema": 3,
  "game_version": "0.1.0-alpha",
  "build": {
    "commit": "00000000",
    "profile": "debug",
    "features": []
  },
  "platform": {
    "arch": "x86_64",
    "cpu": "AMD Ryzen 7 7800X3D 8-Core Processor",
    "logical_threads": 16,
    "physical_cores": null,
    "memory_mb": 64598,
    "os": "windows",
    "os_version": "Windows"
  },
  "gpu": {
    "adapter": "NVIDIA GeForce RTX 5080",
    "backend": "Vulkan",
    "driver": "NVIDIA",
    "driver_info": "621.01",
    "type": "DiscreteGpu",
    "vendor": "0x10de",
    "vram_mb": null
  },
  "display": {
    "hdr": false,
    "output_resolution": [
      2560,
      1440
    ],
    "refresh_rate_hz": null,
    "render_resolution": [
      2560,
      1440
    ],
    "resolution_class": "1440p",
    "vsync": false,
    "window_mode": "borderless"
  },
  "preset": "high",
  "graphics_settings": {
    "graphics": "high",
    "msaa": 4,
    "post_aa": "taa",
    "render_scale": 1.0,
    "shadows": true,
    "ssao": true,
    "upscaler": "taa",
    "vsync": false
  },
  "session_seconds": 36,
  "average_fps": 100.26,
  "low_1pct_fps": 68.49,
  "low_01pct_fps": 54.35,
  "frame": {
    "frames": 3600,
    "histogram": {
      "under_8ms": 0,
      "8_12ms": 3359,
      "12_17ms": 217,
      "17_25ms": 20,
      "25_33ms": 0,
      "33_50ms": 2,
      "50_100ms": 1,
      "over_100ms": 1
    },
    "low_01pct_fps": 54.35,
    "low_1pct_fps": 68.49,
    "max_ms": 114.2,
    "mean_ms": 9.97,
    "p50_ms": 8.9,
    "p95_ms": 14.6,
    "p99_ms": 14.6,
    "p99_9_ms": 18.4
  },
  "slow_frames_over_33ms": 4,
  "slow_frames_over_50ms": 2,
  "warmup": {
    "seconds_excluded": 0,
    "stats_exclude_warmup": false,
    "first_30s_frame": null
  },
  "memory": {
    "peak_process_ram_mb": null
  },
  "limiter": {
    "active": false,
    "paced_frame_share": 0.0
  },
  "limit_share": {
    "cap": 0.0,
    "cpu": 0.458,
    "gpu": 0.542,
    "mixed": 0.0,
    "sim": 0.0
  },
  "frame_split_ms": {
    "gap": 0.0,
    "outside": 0.0,
    "wait": 2.17,
    "work": 7.81
  },
  "stages": [
    {
      "stage": "render",
      "mean_ms": 5.401,
      "p95_ms": 7.9,
      "max_ms": 92.0
    },
    {
      "stage": "sim",
      "mean_ms": 0.997,
      "p95_ms": 1.5,
      "max_ms": 4.1
    },
    {
      "stage": "traffic.tick",
      "mean_ms": 1.066,
      "p95_ms": 1.9,
      "max_ms": 44.2
    }
  ],
  "waits": [
    {
      "stage": "acquire",
      "mean_ms": 2.167,
      "p95_ms": 2.8,
      "max_ms": 8.4
    }
  ],
  "hitches": {
    "causes": [
      {
        "cause": "render",
        "mean_ms": 65.8,
        "share": 0.75
      },
      {
        "cause": "traffic.tick",
        "mean_ms": 68.4,
        "share": 0.25
      }
    ],
    "count": 4,
    "limit_share": {
      "cap": 0.0,
      "cpu": 1.0,
      "gpu": 0.0,
      "mixed": 0.0,
      "sim": 0.0
    },
    "mean_ms": 66.45,
    "per_minute": 6.67,
    "size_buckets": {
      "33_50ms": 2,
      "50_100ms": 1,
      "100_250ms": 1,
      "over_250ms": 0
    },
    "slowest": [
      {
        "cause": "render",
        "ms": 114.2
      },
      {
        "cause": "traffic.tick",
        "ms": 68.4
      },
      {
        "cause": "render",
        "ms": 41.6
      }
    ]
  },
  "scene": {
    "instances": {
      "10k_30k": 1.0
    },
    "people": {
      "0_19": 0.06,
      "20_79": 0.94
    },
    "people_avg": 34.4,
    "people_max": 51,
    "rain": false,
    "time_of_day": "14:20",
    "traffic": {
      "traffic_0_19": 0.3,
      "traffic_20_99": 0.7
    },
    "vehicles_avg": 23.5,
    "vehicles_max": 33
  },
  "top_frame_stages": [
    {
      "stage": "render",
      "mean_ms_per_frame": 5.401
    },
    {
      "stage": "sim",
      "mean_ms_per_frame": 0.997
    },
    {
      "stage": "traffic.tick",
      "mean_ms_per_frame": 1.066
    },
    {
      "stage": "pax",
      "mean_ms_per_frame": 0.342
    }
  ],
  "top_gpu_passes": [],
  "segments": {}
};
