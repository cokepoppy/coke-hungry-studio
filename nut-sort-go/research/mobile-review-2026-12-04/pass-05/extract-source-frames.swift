import AVFoundation
import AppKit
import ImageIO
import UniformTypeIdentifiers

let input = CommandLine.arguments[1]
let outputDirectory = CommandLine.arguments.count > 2 ? CommandLine.arguments[2] : "."
let samples: [(String, Double)] = [
    ("opening", 46.3),
    ("first-stack", 52.0),
    ("second-stack", 54.1),
    ("clear", 57.1),
    ("result-wallet12", 58.1),
    ("settled-wallet28", 60.0),
]
let outputURL = URL(fileURLWithPath: outputDirectory, isDirectory: true)
try FileManager.default.createDirectory(at: outputURL, withIntermediateDirectories: true)
let asset = AVURLAsset(url: URL(fileURLWithPath: input))
let generator = AVAssetImageGenerator(asset: asset)
generator.appliesPreferredTrackTransform = true
generator.requestedTimeToleranceBefore = .zero
generator.requestedTimeToleranceAfter = .zero
for (label, seconds) in samples {
    let request = CMTime(seconds: seconds, preferredTimescale: 29909)
    var actual = CMTime.zero
    let image = try generator.copyCGImage(at: request, actualTime: &actual)
    let filename = String(format: "%@-%.1f-pts-%lld.png", label, seconds, actual.value)
    let destination = outputURL.appendingPathComponent(filename) as CFURL
    guard let writer = CGImageDestinationCreateWithURL(destination, UTType.png.identifier as CFString, 1, nil) else {
        fatalError("Could not create PNG output at \(destination)")
    }
    CGImageDestinationAddImage(writer, image, nil)
    guard CGImageDestinationFinalize(writer) else { fatalError("Could not write \(destination)") }
    print("\(filename) requested=\(seconds) actualPTS=\(actual.value)/\(actual.timescale) dimensions=\(image.width)x\(image.height)")
}
