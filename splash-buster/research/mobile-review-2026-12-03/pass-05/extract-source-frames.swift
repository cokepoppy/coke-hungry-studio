import AppKit
import AVFoundation
import CryptoKit
import Foundation

guard CommandLine.arguments.count == 4 else {
    fputs("usage: swift extract-source-frames.swift VIDEO OUTPUT_DIR MANIFEST_JSON\n", stderr)
    exit(2)
}

let sourceURL = URL(fileURLWithPath: CommandLine.arguments[1]).standardizedFileURL
let outputURL = URL(fileURLWithPath: CommandLine.arguments[2], isDirectory: true).standardizedFileURL
let manifestURL = URL(fileURLWithPath: CommandLine.arguments[3]).standardizedFileURL
try FileManager.default.createDirectory(at: outputURL, withIntermediateDirectories: true)
try FileManager.default.createDirectory(at: manifestURL.deletingLastPathComponent(), withIntermediateDirectories: true)

let asset = AVURLAsset(url: sourceURL)
guard let track = try await asset.loadTracks(withMediaType: .video).first else {
    fputs("No video track found in \(sourceURL.path)\n", stderr)
    exit(1)
}
let sourceData = try Data(contentsOf: sourceURL, options: .mappedIfSafe)
let sourceHash = SHA256.hash(data: sourceData).map { String(format: "%02x", $0) }.joined()
let timeScale = try await track.load(.naturalTimeScale)
let naturalSize = try await track.load(.naturalSize)
let nominalFrameRate = try await track.load(.nominalFrameRate)
let duration = try await asset.load(.duration)
let generator = AVAssetImageGenerator(asset: asset)
generator.appliesPreferredTrackTransform = true
generator.requestedTimeToleranceBefore = .zero
generator.requestedTimeToleranceAfter = .zero

let sampleTimes: [Double] = [
    66.00, 66.25, 66.50, 66.75, 67.50, 68.25, 68.50,
    70.50, 70.75, 72.00, 72.25, 73.75, 74.00,
    76.25, 76.50, 77.25
]
var frames = [[String: Any]]()
var csvRows = ["index,requested_seconds,actual_seconds,source_pts,source_timescale,png_sha256,filename"]

for (index, seconds) in sampleTimes.enumerated() {
    var actualTime = CMTime.zero
    let image = try generator.copyCGImage(
        at: CMTime(seconds: seconds, preferredTimescale: timeScale),
        actualTime: &actualTime
    )
    let png = NSBitmapImageRep(cgImage: image).representation(using: .png, properties: [:])!
    let actualSeconds = CMTimeGetSeconds(actualTime)
    let sourcePTS = CMTimeConvertScale(actualTime, timescale: timeScale, method: .roundHalfAwayFromZero)
    let pngHash = SHA256.hash(data: png).map { String(format: "%02x", $0) }.joined()
    let filename = String(format: "stage6-req-%06.2f-pts-%lld.png", seconds, sourcePTS.value)
    try png.write(to: outputURL.appendingPathComponent(filename), options: .atomic)
    frames.append([
        "index": index,
        "requested_seconds": seconds,
        "actual_seconds": actualSeconds,
        "source_pts": sourcePTS.value,
        "png_sha256": pngHash,
        "filename": filename
    ])
    csvRows.append([
        String(index),
        String(format: "%.6f", seconds),
        String(format: "%.9f", actualSeconds),
        String(sourcePTS.value),
        String(timeScale),
        pngHash,
        "\"\(filename)\""
    ].joined(separator: ","))
}

let manifest: [String: Any] = [
    "source_file_name": sourceURL.lastPathComponent,
    "source_sha256": sourceHash,
    "source_duration_seconds": CMTimeGetSeconds(duration),
    "source_time_scale": timeScale,
    "source_natural_size": ["width": naturalSize.width, "height": naturalSize.height],
    "nominal_frame_rate": nominalFrameRate,
    "requested_times_seconds": sampleTimes,
    "frame_hash_type": "SHA-256 of saved PNG bytes",
    "source_pngs_location": outputURL.path,
    "frames": frames
]
let json = try JSONSerialization.data(withJSONObject: manifest, options: [.prettyPrinted, .sortedKeys])
try json.write(to: manifestURL, options: .atomic)
try csvRows.joined(separator: "\n").write(to: manifestURL.deletingPathExtension().appendingPathExtension("csv"), atomically: true, encoding: .utf8)
print("Extracted \(frames.count) frames from \(sourceURL.path)")
print("Source SHA-256: \(sourceHash)")
