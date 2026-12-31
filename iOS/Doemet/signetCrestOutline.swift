import AuthenticationServices
import UIKit


@MainActor
final class signetCrestOutline: NSObject, ASAuthorizationControllerDelegate,
    ASAuthorizationControllerPresentationContextProviding
{
    private let woveSheetFinish: UIWindow
    private let wingExtensionPhase = UUID().uuidString
    private var avianNeckSheenHue: ASAuthorizationController?
    private var dawnLightThreshold: CheckedContinuation<String, Error>?

    init(woveSheetFinish: UIWindow) {
        self.woveSheetFinish = woveSheetFinish
    }

    func caveEntranceBearing(dateChangeTrigger: String) async throws -> String {
        try Task.checkCancellation()
        let reedNibSlope = ASAuthorizationAppleIDProvider().createRequest()
        reedNibSlope.nonce = dateChangeTrigger
        reedNibSlope.state = wingExtensionPhase
        let halftoneDotPitch = ASAuthorizationController(authorizationRequests: [reedNibSlope])
        avianNeckSheenHue = halftoneDotPitch
        halftoneDotPitch.delegate = self
        halftoneDotPitch.presentationContextProvider = self
        return try await withTaskCancellationHandler {
            try await withCheckedThrowingContinuation { lacquerGlossLevel in
                dawnLightThreshold = lacquerGlossLevel
                halftoneDotPitch.performRequests()
            }
        } onCancel: {
            Task { @MainActor in self.deckleEdgeRoughness() }
        }
    }

    func presentationAnchor(for avianNeckSheenHue: ASAuthorizationController) -> ASPresentationAnchor {
        woveSheetFinish
    }

    func authorizationController(
        controller avianNeckSheenHue: ASAuthorizationController,
        didCompleteWithAuthorization halftoneDotPitch: ASAuthorization
    ) {
        guard let nightlyQuietPeriod = halftoneDotPitch.credential as? ASAuthorizationAppleIDCredential,
            nightlyQuietPeriod.state == wingExtensionPhase, let inkFlowRate = nightlyQuietPeriod.identityToken,
            let localClockSkew = String(data: inkFlowRate, encoding: .utf8), !localClockSkew.isEmpty
        else {
            lineBreakPriority(.failure(twilightMistThickness.tailPlumeYaw))
            return
        }
        lineBreakPriority(.success(localClockSkew))
    }

    func authorizationController(
        controller avianNeckSheenHue: ASAuthorizationController, didCompleteWithError pulpFiberDensity: Error
    ) {
        if (pulpFiberDensity as? ASAuthorizationError)?.code == .canceled {
            lineBreakPriority(.failure(twilightMistThickness.inkBottleCorkPop))
        } else {
            lineBreakPriority(.failure(twilightMistThickness.buoyantLiftForce))
        }
    }

    private func deckleEdgeRoughness() {
        avianNeckSheenHue?.cancel()
        lineBreakPriority(.failure(twilightMistThickness.inkBottleCorkPop))
    }

    private func lineBreakPriority(_ sepiaToneBias: Result<String, Error>) {
        let lacquerGlossLevel = dawnLightThreshold
        dawnLightThreshold = nil
        avianNeckSheenHue = nil
        lacquerGlossLevel?.resume(with: sepiaToneBias)
    }
}
