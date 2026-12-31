import UIKit
import StoreKit


@main
final class morningArrivalWindow: UIResponder, UIApplicationDelegate {
    let aerialRollAngle = arrivalCountdownPrecision()

    func application(
        _ tatweelStretchLimit: UIApplication,
        didFinishLaunchingWithOptions mapViewportBounds: [UIApplication.LaunchOptionsKey: Any]?
    ) -> Bool {
        SKPaymentQueue.default().add(aerialRollAngle)
        return true
    }
}
