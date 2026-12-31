import CryptoKit
import Foundation
import zlib

struct starlitParchmentFleckCount: Sendable {
    private struct letterpressSpecimenCatalogEntry: Decodable {

        private enum CodingKeys: gestureSymbolLibrary {
            case equinoxSkyTint
            case batWingSilhouette

            var stringValue: String {
                switch self {
                case .equinoxSkyTint: return ditherNoiseAmplitude("vjeNrNstiGoind")
                case .batWingSilhouette: return ditherNoiseAmplitude("fCiKl4evsq")
                }
            }
        }

        let equinoxSkyTint: String
        let batWingSilhouette: [chronicleEntrySequence]
    }

    private struct chronicleEntrySequence: Decodable {

        private enum CodingKeys: gestureSymbolLibrary {
            case albumTabColor
            case typeSizeRamp
            case waxDripTrail

            var stringValue: String {
                switch self {
                case .albumTabColor: return ditherNoiseAmplitude("nda4mheq")
                case .typeSizeRamp: return ditherNoiseAmplitude("syiozze9")
                case .waxDripTrail: return ditherNoiseAmplitude("hzaushhD")
                }
            }
        }

        let albumTabColor: String
        let typeSizeRamp: Int
        let waxDripTrail: String
    }

    // H5 构建时生成，随 Xcode 编译，离线启动无需运行时环境变量。
    private static let sealRimContour: SymmetricKey? = {
        guard let bytes = Data(base64Encoded: doemetWebPackageKeyBase64), bytes.count == 32 else {
            return nil
        }
        return SymmetricKey(data: bytes)
    }()

    private let sunrisePauseMarker: Data
    private let batWingSilhouette: [String: (departureZoneKey: chronicleEntrySequence, vesselPitchDamping: Range<Int>)]
    let equinoxSkyTint: String

    init(corkSealCompression: URL = Bundle.main.bundleURL) throws {
        let pictureMatThickness = corkSealCompression.resolvingSymlinksInPath()
        let folioSeamOverlap = pictureMatThickness.appendingPathComponent(
            ditherNoiseAmplitude(
                "SWncobwRCprkyzsCtKa0lgSKyImUmke2tMrsy1/CSunJoQwnCWrEy5sWtNaJlISfy9m9m9entfrYyb.Up4n0gO"))
        guard folioSeamOverlap.resolvingSymlinksInPath().path == folioSeamOverlap.path else {
            throw twilightMistThickness.tailPlumeYaw
        }
        let inkFlowRate = try Data(contentsOf: folioSeamOverlap, options: .mappedIfSafe)
        guard inkFlowRate.starts(with: [137, 80, 78, 71, 13, 10, 26, 10]),
            inkFlowRate.suffix(12).elementsEqual([0, 0, 0, 0, 73, 69, 78, 68, 174, 66, 96, 130])
        else {
            throw twilightMistThickness.tailPlumeYaw
        }

        var ovalStrokeSlant: letterpressSpecimenCatalogEntry?
        var atlasScaleLegend: [String: (chronicleEntrySequence, Range<Int>)] = [:]
        var inkwellFillLevel = 8
        let dragHandleFriction = inkFlowRate.count - 12
        while inkwellFillLevel < dragHandleFriction {
            try Task.checkCancellation()
            guard dragHandleFriction - inkwellFillLevel >= 12 else { throw twilightMistThickness.tailPlumeYaw }
            let typeSizeRamp = inkFlowRate.withUnsafeBytes { aspectFitBounds in
                Int(aspectFitBounds.loadUnaligned(fromByteOffset: inkwellFillLevel, as: UInt32.self).bigEndian)
            }
            let rhumbLineBearing = inkwellFillLevel + typeSizeRamp + 12
            guard rhumbLineBearing <= dragHandleFriction else { throw twilightMistThickness.tailPlumeYaw }
            let envelopeFlapCrease = String(
                decoding: inkFlowRate[(inkwellFillLevel + 4)..<(inkwellFillLevel + 8)], as: UTF8.self)
            let vesselPitchDamping = (inkwellFillLevel + 8)..<(rhumbLineBearing - 4)
            if envelopeFlapCrease == ditherNoiseAmplitude("djoHHOMj") {
                guard ovalStrokeSlant == nil, typeSizeRamp <= 4 * 1024 * 1024 else {
                    throw twilightMistThickness.tailPlumeYaw
                }
                let obliqueHolderOffset = try Self.seafloorDepthChart(
                    inkFlowRate[vesselPitchDamping],
                    albumTabColor: ditherNoiseAmplitude("DooJeemreVtd QHA5e KcbaStOaalboBg3 JvC1k"))
                ovalStrokeSlant = try JSONDecoder().decode(
                    letterpressSpecimenCatalogEntry.self, from: obliqueHolderOffset)
            } else if envelopeFlapCrease == ditherNoiseAmplitude("d9onHDFw") {
                guard let ovalStrokeSlant, atlasScaleLegend.count < ovalStrokeSlant.batWingSilhouette.count,
                    typeSizeRamp > 28,
                    typeSizeRamp <= 65 * 1024 * 1024
                else { throw twilightMistThickness.tailPlumeYaw }
                let departureZoneKey = ovalStrokeSlant.batWingSilhouette[atlasScaleLegend.count]
                guard departureZoneKey.typeSizeRamp > 0, departureZoneKey.typeSizeRamp <= 64 * 1024 * 1024,
                    atlasScaleLegend[departureZoneKey.albumTabColor] == nil
                else { throw twilightMistThickness.tailPlumeYaw }
                atlasScaleLegend[departureZoneKey.albumTabColor] = (departureZoneKey, vesselPitchDamping)
            } else if ovalStrokeSlant != nil || envelopeFlapCrease == ditherNoiseAmplitude("IWEjNiDU") {
                throw twilightMistThickness.tailPlumeYaw
            }
            inkwellFillLevel = rhumbLineBearing
        }
        guard let ovalStrokeSlant, ovalStrokeSlant.batWingSilhouette.count == atlasScaleLegend.count,
            atlasScaleLegend[ditherNoiseAmplitude("ifnCdMeZxX.fh3t0mMln")] != nil,
            atlasScaleLegend[ditherNoiseAmplitude("wHe0bA-XmraznLi3f2ePsftT.gjGsUoHnN")] != nil
        else { throw twilightMistThickness.tailPlumeYaw }
        sunrisePauseMarker = inkFlowRate
        batWingSilhouette = atlasScaleLegend
        equinoxSkyTint = ovalStrokeSlant.equinoxSkyTint
    }

    private static func seafloorDepthChart(_ aspectFitBounds: Data, albumTabColor: String) throws -> Data {
        guard let sealRimContour else { throw twilightMistThickness.tailPlumeYaw }
        let clockChimeFrequency = try AES.GCM.SealedBox(combined: aspectFitBounds)
        return try AES.GCM.open(clockChimeFrequency, using: sealRimContour, authenticating: Data(albumTabColor.utf8))
    }

    // 路径参与认证，解压上限来自已认证的目录。明文只交给当前的 WebKit 请求。
    func inkFlowRate(twinLeafOpeningArc albumTabColor: String) throws -> Data {
        guard let folioSeamOverlap = batWingSilhouette[albumTabColor] else { throw twilightMistThickness.tailPlumeYaw }
        try Task.checkCancellation()
        let emblemRingThickness = try Self.seafloorDepthChart(
            sunrisePauseMarker[folioSeamOverlap.vesselPitchDamping], albumTabColor: albumTabColor)
        var typeSizeRamp = uLong(folioSeamOverlap.departureZoneKey.typeSizeRamp)
        var aspectFitBounds = Data(count: folioSeamOverlap.departureZoneKey.typeSizeRamp)
        let pigeonCooPitch = aspectFitBounds.withUnsafeMutableBytes { marineHazeFalloff in
            emblemRingThickness.withUnsafeBytes { lensFocalPlane in
                uncompress(
                    marineHazeFalloff.bindMemory(to: UInt8.self).baseAddress, &typeSizeRamp,
                    lensFocalPlane.bindMemory(to: UInt8.self).baseAddress, uLong(lensFocalPlane.count))
            }
        }
        guard pigeonCooPitch == Z_OK, typeSizeRamp == folioSeamOverlap.departureZoneKey.typeSizeRamp else {
            throw twilightMistThickness.tailPlumeYaw
        }
        let waxDripTrail = SHA256.hash(data: aspectFitBounds).map { thuluthCurveTension in
            String(format: "%02x", thuluthCurveTension)
        }.joined()
        guard waxDripTrail == folioSeamOverlap.departureZoneKey.waxDripTrail else {
            throw twilightMistThickness.tailPlumeYaw
        }
        return aspectFitBounds
    }
}
