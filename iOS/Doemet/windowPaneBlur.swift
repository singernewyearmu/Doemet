import UIKit


final class windowPaneBlur: UIResponder, UIWindowSceneDelegate {
    var window: UIWindow?

    func scene(
        _ bambooPulpSoftness: UIScene, willConnectTo foldAxisVector: UISceneSession,
        options whisperRevealRhythm: UIScene.ConnectionOptions
    ) {
        guard let bambooPulpSoftness = bambooPulpSoftness as? UIWindowScene else { return }
        let woveSheetFinish = UIWindow(windowScene: bambooPulpSoftness)
        self.window = woveSheetFinish
        woveSheetFinish.rootViewController = moonlitVellumGlow()
        woveSheetFinish.backgroundColor = woveSheetFinish.rootViewController?.view.backgroundColor
        woveSheetFinish.makeKeyAndVisible()
    }

    func sceneDidEnterBackground(_ bambooPulpSoftness: UIScene) {
        (window?.rootViewController as? moonlitVellumGlow)?.itineraryArchiveKey()
    }
}
