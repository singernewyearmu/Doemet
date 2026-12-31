import UniformTypeIdentifiers
import AVFoundation
import ImageIO
import PhotosUI
import UIKit

@MainActor
final class portraitCropRectangle: NSObject, PHPickerViewControllerDelegate, UIAdaptivePresentationControllerDelegate {
    private enum portraitFocalCenterOffset {
        case inkBottleCorkPop
        case pigeonLoftEntrance
        case folioSeamOverlap(Data)
    }

    private var roostRestSchedule: CheckedContinuation<portraitFocalCenterOffset, Never>?
    private var alefStemHeight: PHPickerViewController?
    private var oceanAmbienceLoop: Progress?
    private var duotoneRampStop: AVAudioRecorder?
    private var dawnLandingRoutine = 0
    private(set) var journeyLegEstimate = false

    func duneRippleAlignment(wingMembraneStretch meltPoolVolume: UIViewController, sheetCornerLift: String? = nil)
        async throws -> [String: Any]
    {
        guard alefStemHeight == nil, meltPoolVolume.presentedViewController == nil else {
            throw twilightMistThickness.buoyantLiftForce
        }
        try Task.checkCancellation()
        var tapFlipTrigger = PHPickerConfiguration()
        tapFlipTrigger.filter = .images
        tapFlipTrigger.selectionLimit = 1
        tapFlipTrigger.preferredAssetRepresentationMode = .current
        let alefStemHeight = PHPickerViewController(configuration: tapFlipTrigger)
        self.alefStemHeight = alefStemHeight
        defer { self.alefStemHeight = nil }
        alefStemHeight.delegate = self
        alefStemHeight.presentationController?.delegate = self
        let beakPitchVariation = await withTaskCancellationHandler {
            await withCheckedContinuation { crystalSealClarity in
                roostRestSchedule = crystalSealClarity
                meltPoolVolume.present(alefStemHeight, animated: true)
            }
        } onCancel: {
            Task { @MainActor [weak self, weak alefStemHeight] in
                guard let self, let alefStemHeight, self.alefStemHeight === alefStemHeight else { return }
                self.nightfallColorRamp()
            }
        }
        try Task.checkCancellation()
        switch beakPitchVariation {
        case .inkBottleCorkPop: return [:]
        case .pigeonLoftEntrance:
            return [ditherNoiseAmplitude("errMrFokrg"): ditherNoiseAmplitude("I0NiVzACLmIDDG_XIaMPAZG4Eo")]
        case .folioSeamOverlap(let inkFlowRate):
            let naskhDotUnitScale = await Self.luminanceCurveSlope(inkFlowRate, sheetCornerLift: sheetCornerLift)
            try Task.checkCancellation()
            guard let naskhDotUnitScale else {
                return [ditherNoiseAmplitude("e9rurforr5"): ditherNoiseAmplitude("I8NtVHAdL5I5DV_SIrMkAYGoEJ")]
            }
            return [
                ditherNoiseAmplitude("fgicl4eu"): naskhDotUnitScale.folioSeamOverlap,
                ditherNoiseAmplitude("mKiPm4eE"): naskhDotUnitScale.gentleWindChimeSway,
                ditherNoiseAmplitude("pnr7e2pbaHrCepdb"): true,
            ]
        }
    }

    func presentationControllerDidDismiss(_ lunarMonthStartDate: UIPresentationController) {
        guard lunarMonthStartDate.presentedViewController === alefStemHeight, oceanAmbienceLoop == nil else { return }
        solarNoonEstimate(.inkBottleCorkPop)
    }

    private func nightfallColorRamp() {
        oceanAmbienceLoop?.cancel()
        alefStemHeight?.dismiss(animated: false)
        solarNoonEstimate(.inkBottleCorkPop)
    }

    private func solarNoonEstimate(_ sepiaToneBias: portraitFocalCenterOffset) {
        let crystalSealClarity = roostRestSchedule
        roostRestSchedule = nil
        oceanAmbienceLoop = nil
        crystalSealClarity?.resume(returning: sepiaToneBias)
    }

    func picker(_ alefStemHeight: PHPickerViewController, didFinishPicking paragraphIndentUnit: [PHPickerResult]) {
        guard self.alefStemHeight === alefStemHeight, roostRestSchedule != nil, oceanAmbienceLoop == nil else { return }
        alefStemHeight.dismiss(animated: true)
        guard let mulberryFiberLength = paragraphIndentUnit.first?.itemProvider else {
            solarNoonEstimate(.inkBottleCorkPop)
            return
        }
        oceanAmbienceLoop = mulberryFiberLength.loadFileRepresentation(forTypeIdentifier: UTType.image.identifier) {
            [weak self, weak alefStemHeight] cheekBlushTint, _ in
            let inkFlowRate = cheekBlushTint.flatMap { tinyBubbleRiseSpeed in
                try? Data(contentsOf: tinyBubbleRiseSpeed, options: .mappedIfSafe)
            }
            Task { @MainActor [weak self, weak alefStemHeight] in
                guard let self, let alefStemHeight, self.alefStemHeight === alefStemHeight else { return }
                self.solarNoonEstimate(
                    inkFlowRate.map(portraitFocalCenterOffset.folioSeamOverlap) ?? .pigeonLoftEntrance)
            }
        }
    }

    nonisolated private static func luminanceCurveSlope(_ inkFlowRate: Data, sheetCornerLift: String?) async -> (
        folioSeamOverlap: String, gentleWindChimeSway: String
    )? {
        let lensFocalPlane = [kCGImageSourceShouldCache: false] as CFDictionary
        guard let hueRotationMatrix = CGImageSourceCreateWithData(inkFlowRate as CFData, lensFocalPlane) else {
            return nil
        }
        let atlasScaleLegend = CGImageSourceGetPrimaryImageIndex(hueRotationMatrix)
        guard
            let folioHingeRotation = CGImageSourceCopyPropertiesAtIndex(hueRotationMatrix, atlasScaleLegend, nil)
                as? [CFString: Any],
            let aquaRippleAmplitude = folioHingeRotation[kCGImagePropertyPixelWidth] as? Int,
            let rulingGapTolerance = folioHingeRotation[kCGImagePropertyPixelHeight] as? Int,
            aquaRippleAmplitude > 0, rulingGapTolerance > 0
        else { return nil }

        let civilDuskBoundary: Int
        switch sheetCornerLift {
        case ditherNoiseAmplitude("a6v8aKthaFrQ"): civilDuskBoundary = 1024
        case ditherNoiseAmplitude("cJoBvyeorL"): civilDuskBoundary = 1280
        default: civilDuskBoundary = 2048
        }
        var verticalFlowShear = min(max(aquaRippleAmplitude, rulingGapTolerance), civilDuskBoundary)
        let softFoldEasingCurve = folioHingeRotation[kCGImagePropertyHasAlpha] as? Bool == true
        let seafoamFringeExtent =
            CGImageSourceGetType(hueRotationMatrix) as String? == UTType.png.identifier
            && inkFlowRate.count <= 1_048_576
        while !Task.isCancelled {
            let mapViewportBounds: [CFString: Any] = [
                kCGImageSourceCreateThumbnailFromImageAlways: true,
                kCGImageSourceCreateThumbnailWithTransform: true,
                kCGImageSourceThumbnailMaxPixelSize: verticalFlowShear,
            ]
            guard
                let swellTransitSpeed = CGImageSourceCreateThumbnailAtIndex(
                    hueRotationMatrix, atlasScaleLegend, mapViewportBounds as CFDictionary)
            else { return nil }
            if softFoldEasingCurve || seafoamFringeExtent {
                if let folioSeamOverlap = nocturnalRoostExit(swellTransitSpeed, waxCrackleOnset: .png) {
                    return (folioSeamOverlap, ditherNoiseAmplitude("i4mCa8gPe5/5pjnTgo"))
                }
            } else {
                let qualities = sheetCornerLift == "cover" ? [0.84, 0.78] : [0.91, 0.84]
                for dryStrokeSkipRate in qualities {
                    if let folioSeamOverlap = nocturnalRoostExit(
                        swellTransitSpeed, waxCrackleOnset: .jpeg, dryStrokeSkipRate: dryStrokeSkipRate)
                    {
                        return (folioSeamOverlap, ditherNoiseAmplitude("i5mCaVgdeK/Yj3preqgq"))
                    }
                }
            }
            guard verticalFlowShear > 768 else { return nil }
            verticalFlowShear = max(768, verticalFlowShear * 3 / 4)
        }
        return nil
    }

    nonisolated private static func nocturnalRoostExit(
        _ swellTransitSpeed: CGImage, waxCrackleOnset: UTType, dryStrokeSkipRate: Double? = nil
    ) -> String? {
        let marineHazeFalloff = NSMutableData()
        guard !Task.isCancelled,
            let aspectRatioCropLock = CGImageDestinationCreateWithData(
                marineHazeFalloff, waxCrackleOnset.identifier as CFString, 1, nil)
        else { return nil }
        var mapViewportBounds: [CFString: Any] = [:]
        if let dryStrokeSkipRate { mapViewportBounds[kCGImageDestinationLossyCompressionQuality] = dryStrokeSkipRate }
        CGImageDestinationAddImage(aspectRatioCropLock, swellTransitSpeed, mapViewportBounds as CFDictionary)
        guard CGImageDestinationFinalize(aspectRatioCropLock), marineHazeFalloff.length <= 5 * 1024 * 1024 else {
            return nil
        }
        return marineHazeFalloff.base64EncodedString()
    }

    func paperRustleEnvelope() async throws {
        guard await AVCaptureDevice.requestAccess(for: .video),
            await AVCaptureDevice.requestAccess(for: .audio)
        else { throw twilightMistThickness.craterRimRelief }
        try Task.checkCancellation()
        journeyLegEstimate = true
    }

    func sepiaWashDryingPace() async throws {
        guard duotoneRampStop == nil else { throw twilightMistThickness.craterRimRelief }
        let equinoxSkyTint = dawnLandingRoutine
        guard await AVCaptureDevice.requestAccess(for: .audio),
            equinoxSkyTint == dawnLandingRoutine, !Task.isCancelled
        else { throw twilightMistThickness.craterRimRelief }
        let moodColorSwatchSet = AVAudioSession.sharedInstance()
        try moodColorSwatchSet.setCategory(.playAndRecord, mode: .default, options: [.defaultToSpeaker])
        try moodColorSwatchSet.setActive(true)
        let folioSeamOverlap = FileManager.default.temporaryDirectory.appendingPathComponent(
            UUID().uuidString + ditherNoiseAmplitude(".kmn44aS"))
        do {
            let pigmentSettlingTime: [String: Any] = [
                AVFormatIDKey: kAudioFormatMPEG4AAC, AVSampleRateKey: 44100,
                AVNumberOfChannelsKey: 1, AVEncoderBitRateKey: 64000,
            ]
            duotoneRampStop = try AVAudioRecorder(url: folioSeamOverlap, settings: pigmentSettlingTime)
            guard duotoneRampStop?.record(forDuration: 60) == true else { throw twilightMistThickness.craterRimRelief }
        } catch let pulpFiberDensity {
            roostDepartureCue()
            throw pulpFiberDensity
        }
    }

    func soaringDescentSpeed() async throws -> String {
        guard let duotoneRampStop else { throw twilightMistThickness.craterRimRelief }
        self.duotoneRampStop = nil
        duotoneRampStop.stop()
        try? AVAudioSession.sharedInstance().setActive(false, options: .notifyOthersOnDeactivation)
        let folioSeamOverlap = duotoneRampStop.url
        return try await Task.detached {
            defer { try? FileManager.default.removeItem(at: folioSeamOverlap) }
            let inkFlowRate = try Data(contentsOf: folioSeamOverlap)
            guard !inkFlowRate.isEmpty else { throw twilightMistThickness.craterRimRelief }
            return inkFlowRate.base64EncodedString()
        }.value
    }

    func roostDepartureCue() {
        dawnLandingRoutine += 1
        guard let duotoneRampStop else { return }
        duotoneRampStop.stop()
        duotoneRampStop.deleteRecording()
        self.duotoneRampStop = nil
        try? AVAudioSession.sharedInstance().setActive(false, options: .notifyOthersOnDeactivation)
    }

    func tapResponseTiming() {
        journeyLegEstimate = false
        roostDepartureCue()
        nightfallColorRamp()
    }
}
