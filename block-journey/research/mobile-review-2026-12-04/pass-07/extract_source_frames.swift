import AVFoundation
import CryptoKit
import CoreGraphics
import Foundation
import ImageIO
import UniformTypeIdentifiers

guard CommandLine.arguments.count >= 4 else {
    fputs("Usage: extract_source_frames.swift INPUT.mp4 OUTPUT_DIR TIME [TIME ...]\n", stderr)
    exit(2)
}

let input = URL(fileURLWithPath: CommandLine.arguments[1])
let outputDirectory = URL(fileURLWithPath: CommandLine.arguments[2], isDirectory: true)
let requestedTimes = CommandLine.arguments.dropFirst(3).compactMap(Double.init)
let semaphore = DispatchSemaphore(value: 0)

Task {
    defer { semaphore.signal() }
    do {
        try FileManager.default.createDirectory(at: outputDirectory, withIntermediateDirectories: true)
        let asset = AVURLAsset(url: input)
        let duration = CMTimeGetSeconds(try await asset.load(.duration))
        let generator = AVAssetImageGenerator(asset: asset)
        generator.appliesPreferredTrackTransform = true
        generator.requestedTimeToleranceBefore = .zero
        generator.requestedTimeToleranceAfter = .zero
        print("duration=\(duration)s")
        for requestedSeconds in requestedTimes {
            var actualTime = CMTime.zero
            let requestedTime = CMTime(seconds: requestedSeconds, preferredTimescale: 38_050)
            let frame = try generator.copyCGImage(at: requestedTime, actualTime: &actualTime)
            let filename = String(format: "source-req-%06.3f-pts-%lld.png", requestedSeconds, actualTime.value)
            let output = outputDirectory.appendingPathComponent(filename)
            guard let destination = CGImageDestinationCreateWithURL(output as CFURL, UTType.png.identifier as CFString, 1, nil) else {
                throw NSError(domain: "BlockJourneyFrame", code: 1, userInfo: [NSLocalizedDescriptionKey: "Could not create PNG destination"])
            }
            CGImageDestinationAddImage(destination, frame, nil)
            guard CGImageDestinationFinalize(destination) else {
                throw NSError(domain: "BlockJourneyFrame", code: 2, userInfo: [NSLocalizedDescriptionKey: "Could not finalize PNG"])
            }
            let digest = SHA256.hash(data: try Data(contentsOf: output)).map { String(format: "%02x", $0) }.joined()
            print("requested=\(requestedSeconds)s actual=\(CMTimeGetSeconds(actualTime))s PTS=\(actualTime.value)/\(actualTime.timescale) size=\(frame.width)x\(frame.height) sha256=\(digest) file=\(filename)")
        }
    } catch {
        fputs("Frame extraction failed: \(error)\n", stderr)
        exit(1)
    }
}

semaphore.wait()
