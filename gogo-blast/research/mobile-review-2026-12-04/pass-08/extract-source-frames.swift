import AVFoundation
import CryptoKit
import Foundation
import ImageIO
import UniformTypeIdentifiers

guard CommandLine.arguments.count >= 4 else {
    fputs("Usage: swift extract-source-frames.swift VIDEO.mp4 OUTPUT_DIR SECOND [SECOND ...]\n", stderr)
    exit(2)
}

let sourceURL = URL(fileURLWithPath: CommandLine.arguments[1])
let outputURL = URL(fileURLWithPath: CommandLine.arguments[2], isDirectory: true)
let seconds = CommandLine.arguments.dropFirst(3).compactMap(Double.init)
try FileManager.default.createDirectory(at: outputURL, withIntermediateDirectories: true)

let asset = AVURLAsset(url: sourceURL)
let videoTrack = asset.tracks(withMediaType: .video).first!
let trackSize = videoTrack.naturalSize
let timescale: CMTimeScale = 15360
let generator = AVAssetImageGenerator(asset: asset)
generator.appliesPreferredTrackTransform = true
generator.requestedTimeToleranceBefore = .zero
generator.requestedTimeToleranceAfter = .zero

for second in seconds {
    let requested = CMTime(seconds: second, preferredTimescale: timescale)
    var actual = CMTime.zero
    let cgImage = try generator.copyCGImage(at: requested, actualTime: &actual)
    let name = String(format: "source-level3-%02ds-%dx%d.png", Int(second.rounded()), Int(abs(trackSize.width)), Int(abs(trackSize.height)))
    let targetURL = outputURL.appendingPathComponent(name)
    guard let destination = CGImageDestinationCreateWithURL(targetURL as CFURL, UTType.png.identifier as CFString, 1, nil) else {
        throw NSError(domain: "GogoSourceFrame", code: 1, userInfo: [NSLocalizedDescriptionKey: "Cannot create PNG destination: \(targetURL.path)"])
    }
    CGImageDestinationAddImage(destination, cgImage, nil)
    guard CGImageDestinationFinalize(destination) else {
        throw NSError(domain: "GogoSourceFrame", code: 2, userInfo: [NSLocalizedDescriptionKey: "Cannot write PNG: \(targetURL.path)"])
    }
    let data = try Data(contentsOf: targetURL)
    let digest = SHA256.hash(data: data).map { String(format: "%02x", $0) }.joined()
    print("{\"requestedSeconds\":\(second),\"requestedPTS\":\(CMTimeConvertScale(requested, timescale: timescale, method: .default).value),\"actualSeconds\":\(CMTimeGetSeconds(actual)),\"actualPTS\":\(CMTimeConvertScale(actual, timescale: timescale, method: .default).value),\"width\":\(cgImage.width),\"height\":\(cgImage.height),\"sha256\":\"\(digest)\",\"file\":\"\(name)\"}")
}
