import Foundation
import AVFoundation
import CoreVideo
import ImageIO

struct FrameEntry: Decodable {
    let file: String
    let t: Double
}
struct Manifest: Decodable {
    let width: Int
    let height: Int
    let duration: Double
    let frames: [FrameEntry]
}

let args = CommandLine.arguments
guard args.count >= 4 else {
    fputs("Usage: encode <frames.json> <bgm.wav> <output.mp4>\n", stderr)
    exit(1)
}
let manifestPath = args[1]
let wavPath = args[2]
let outPath = args[3]
let tmpVideoPath = outPath + ".video.mp4"

let data = try Data(contentsOf: URL(fileURLWithPath: manifestPath))
let manifest = try JSONDecoder().decode(Manifest.self, from: data)
let width = manifest.width
let height = manifest.height
let fps = 30
let totalFrames = max(1, Int(ceil(manifest.duration * Double(fps))))

try? FileManager.default.removeItem(atPath: tmpVideoPath)
try? FileManager.default.removeItem(atPath: outPath)

let writer = try AVAssetWriter(outputURL: URL(fileURLWithPath: tmpVideoPath), fileType: .mp4)
let videoSettings: [String: Any] = [
    AVVideoCodecKey: AVVideoCodecType.h264,
    AVVideoWidthKey: width,
    AVVideoHeightKey: height,
    AVVideoCompressionPropertiesKey: [
        AVVideoAverageBitRateKey: 8_000_000,
        AVVideoProfileLevelKey: AVVideoProfileLevelH264HighAutoLevel
    ]
]
let input = AVAssetWriterInput(mediaType: .video, outputSettings: videoSettings)
input.expectsMediaDataInRealTime = false

let pbAttrs: [String: Any] = [
    kCVPixelBufferPixelFormatTypeKey as String: kCVPixelFormatType_32BGRA,
    kCVPixelBufferWidthKey as String: width,
    kCVPixelBufferHeightKey as String: height
]
let adaptor = AVAssetWriterInputPixelBufferAdaptor(assetWriterInput: input, sourcePixelBufferAttributes: pbAttrs)
writer.add(input)
writer.startWriting()
writer.startSession(atSourceTime: .zero)

func loadBuffer(from filePath: String, pool: CVPixelBufferPool) -> CVPixelBuffer? {
    guard let src = CGImageSourceCreateWithURL(URL(fileURLWithPath: filePath) as CFURL, nil),
          let cg = CGImageSourceCreateImageAtIndex(src, 0, nil) else { return nil }
    var pbOpt: CVPixelBuffer?
    CVPixelBufferPoolCreatePixelBuffer(nil, pool, &pbOpt)
    guard let pb = pbOpt else { return nil }
    CVPixelBufferLockBaseAddress(pb, [])
    defer { CVPixelBufferUnlockBaseAddress(pb, []) }
    guard let base = CVPixelBufferGetBaseAddress(pb) else { return nil }
    let cs = CGColorSpaceCreateDeviceRGB()
    let bpr = CVPixelBufferGetBytesPerRow(pb)
    let info = CGBitmapInfo.byteOrder32Little.rawValue | CGImageAlphaInfo.premultipliedFirst.rawValue
    guard let ctx = CGContext(data: base, width: width, height: height, bitsPerComponent: 8, bytesPerRow: bpr, space: cs, bitmapInfo: info) else { return nil }
    ctx.draw(cg, in: CGRect(x: 0, y: 0, width: width, height: height))
    return pb
}

guard let pool = adaptor.pixelBufferPool else { fatalError("No pixelBufferPool") }
var srcIdx = 0
var cachedFile = ""
var cachedPB: CVPixelBuffer? = nil

for f in 0..<totalFrames {
    let targetT = Double(f) / Double(fps)
    while srcIdx + 1 < manifest.frames.count && manifest.frames[srcIdx + 1].t <= targetT {
        srcIdx += 1
    }
    let file = manifest.frames[srcIdx].file
    if file != cachedFile {
        cachedPB = loadBuffer(from: file, pool: pool)
        cachedFile = file
    }
    while !input.isReadyForMoreMediaData {
        Thread.sleep(forTimeInterval: 0.002)
    }
    if let pb = cachedPB {
        let pts = CMTime(value: CMTimeValue(f), timescale: CMTimeScale(fps))
        adaptor.append(pb, withPresentationTime: pts)
    }
}

input.markAsFinished()
let sem1 = DispatchSemaphore(value: 0)
writer.finishWriting { sem1.signal() }
sem1.wait()

if writer.status != .completed {
    fatalError("Video write failed: \(String(describing: writer.error))")
}

let comp = AVMutableComposition()
let vAsset = AVURLAsset(url: URL(fileURLWithPath: tmpVideoPath))
let aAsset = AVURLAsset(url: URL(fileURLWithPath: wavPath))
let vDur = vAsset.duration

if let vTrack = vAsset.tracks(withMediaType: .video).first,
   let compV = comp.addMutableTrack(withMediaType: .video, preferredTrackID: kCMPersistentTrackID_Invalid) {
    try compV.insertTimeRange(CMTimeRange(start: .zero, duration: vDur), of: vTrack, at: .zero)
}
if let aTrack = aAsset.tracks(withMediaType: .audio).first,
   let compA = comp.addMutableTrack(withMediaType: .audio, preferredTrackID: kCMPersistentTrackID_Invalid) {
    let aDur = min(vDur, aAsset.duration)
    try compA.insertTimeRange(CMTimeRange(start: .zero, duration: aDur), of: aTrack, at: .zero)
}

guard let exporter = AVAssetExportSession(asset: comp, presetName: AVAssetExportPresetHighestQuality) else {
    fatalError("Cannot create exporter")
}
exporter.outputURL = URL(fileURLWithPath: outPath)
exporter.outputFileType = .mp4
exporter.shouldOptimizeForNetworkUse = true

let sem2 = DispatchSemaphore(value: 0)
exporter.exportAsynchronously { sem2.signal() }
sem2.wait()

try? FileManager.default.removeItem(atPath: tmpVideoPath)
if exporter.status == .completed {
    print("DONE MP4:", outPath)
} else {
    fatalError("Mux failed: \(String(describing: exporter.error))")
}
