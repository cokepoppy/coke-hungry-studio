import AVFoundation
import CryptoKit
import CoreGraphics
import Foundation
import ImageIO
import UniformTypeIdentifiers

guard CommandLine.arguments.count >= 3 else {
    fputs("Usage: swift extract_source_frame.swift INPUT.mp4 OUTPUT.png [REQUESTED_SECONDS]\n", stderr)
    exit(2)
}

let input = URL(fileURLWithPath: CommandLine.arguments[1])
let output = URL(fileURLWithPath: CommandLine.arguments[2])
let requestedSeconds = CommandLine.arguments.count > 3 ? (Double(CommandLine.arguments[3]) ?? 26.0) : 26.0
let semaphore = DispatchSemaphore(value: 0)

Task {
    defer { semaphore.signal() }
    do {
        let asset = AVURLAsset(url: input)
        let generator = AVAssetImageGenerator(asset: asset)
        generator.appliesPreferredTrackTransform = true
        generator.requestedTimeToleranceBefore = .zero
        generator.requestedTimeToleranceAfter = .zero
        var actualTime = CMTime.zero
        let requestedTime = CMTime(seconds: requestedSeconds, preferredTimescale: 11_976)
        let frame = try generator.copyCGImage(at: requestedTime, actualTime: &actualTime)
        guard let destination = CGImageDestinationCreateWithURL(output as CFURL, UTType.png.identifier as CFString, 1, nil) else {
            throw NSError(domain: "MatchOutFrame", code: 1, userInfo: [NSLocalizedDescriptionKey: "Could not create PNG destination"])
        }
        CGImageDestinationAddImage(destination, frame, nil)
        guard CGImageDestinationFinalize(destination) else {
            throw NSError(domain: "MatchOutFrame", code: 2, userInfo: [NSLocalizedDescriptionKey: "Could not finalize PNG"])
        }
        let digest = SHA256.hash(data: try Data(contentsOf: output)).map { String(format: "%02x", $0) }.joined()
        print("requested=\(requestedSeconds)s actual=\(CMTimeGetSeconds(actualTime))s size=\(frame.width)x\(frame.height) sha256=\(digest)")
    } catch {
        fputs("Frame extraction failed: \(error)\n", stderr)
        exit(1)
    }
}

semaphore.wait()
