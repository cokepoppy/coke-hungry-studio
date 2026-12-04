import AVFoundation
import Foundation

guard CommandLine.arguments.count >= 2 else {
    fputs("Usage: probe_source_tracks.swift INPUT.mp4\n", stderr)
    exit(2)
}

let url = URL(fileURLWithPath: CommandLine.arguments[1])
let semaphore = DispatchSemaphore(value: 0)
Task {
    defer { semaphore.signal() }
    do {
        let asset = AVURLAsset(url: url)
        let duration = try await asset.load(.duration)
        print("assetDuration=\(CMTimeGetSeconds(duration))s")
        let tracks = try await asset.load(.tracks)
        for track in tracks {
            let range = try await track.load(.timeRange)
            let rate = try await track.load(.nominalFrameRate)
            let start = CMTimeGetSeconds(range.start)
            let end = CMTimeGetSeconds(CMTimeRangeGetEnd(range))
            print("type=\(track.mediaType.rawValue) start=\(start)s duration=\(CMTimeGetSeconds(range.duration))s end=\(end)s timescale=\(range.duration.timescale) nominalFrameRate=\(rate)")
        }
    } catch {
        fputs("Track probe failed: \(error)\n", stderr)
        exit(1)
    }
}
semaphore.wait()
