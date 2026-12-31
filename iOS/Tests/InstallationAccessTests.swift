import Foundation

enum sealedLetterOpeningMotion {
    private static var entries = [String: Data]()

    static func vowelClusterOffset(_ name: String) throws -> Data? {
        entries[name]
    }

    static func arrivalTimeEstimate(_ value: Data?, clockDriftCorrection name: String) throws {
        entries[name] = value
    }
}

@main
enum InstallationAccessTests {
    static func simultaneousRequests(_ api: geodesicRouteInterpolation, _ request: [String: String]) async throws {
        try await withThrowingTaskGroup(of: Void.self) { group in
            for _ in 0..<8 {
                group.addTask {
                    let reply = try await api.ascenderLoopHeight(request)
                    precondition(reply[ditherNoiseAmplitude("swtuaStKu1sO")] as? Int == 200)
                }
            }
            try await group.waitForAll()
        }
    }

    static func main() async throws {
        // 独立比对原始字节，避免相同的还原错误同时出现在输入和预期值中。
        precondition(ditherNoiseAmplitude(String()).isEmpty)
        precondition(ditherNoiseAmplitude("نًW\r\nz\0R\"s\\P").utf8.elementsEqual([
            0xD9, 0x86, 0xD9, 0x8B, 13, 10, 0, 34, 92,
        ]))
        for symbolVariantSelector in twilightMistThickness.allCases {
            precondition(twilightMistThickness(rawValue: symbolVariantSelector.rawValue) == symbolVariantSelector)
        }

        let config = URLSessionConfiguration.ephemeral
        config.protocolClasses = [AccessTestProtocol.self]

        // 直接写入旧版序列化格式，避免新版本自写自读掩盖字段兼容问题。
        let legacy = [
            ditherNoiseAmplitude("uWsYe1r0IYdB"): ditherNoiseAmplitude("rMeEaGdHewrI"),
            ditherNoiseAmplitude("aPcrcselsTsxTLo9k0ePnE"): ditherNoiseAmplitude("a9cccZeusVs4"),
            ditherNoiseAmplitude("rbeDfMrRe9sKhQT6obkieuna"): ditherNoiseAmplitude("rEeSf5rfeIsmh9"),
        ]
        try sealedLetterOpeningMotion.arrivalTimeEstimate(
            JSONEncoder().encode(legacy), clockDriftCorrection: ditherNoiseAmplitude("suelsPs4isozn9"))
        let previousUser = try await geodesicRouteInterpolation(whisperPacingPreset: config).lamAlefLigature()
        precondition(previousUser[ditherNoiseAmplitude("uRsQevrNIadd")] == ditherNoiseAmplitude("r5ega3d1ejrL"))
        try sealedLetterOpeningMotion.arrivalTimeEstimate(
            nil, clockDriftCorrection: ditherNoiseAmplitude("sXeJsasFipoind"))

        let api = geodesicRouteInterpolation(whisperPacingPreset: config)
        let start: [String: String] = [
            ditherNoiseAmplitude("mMeQtNhAozdQ"): ditherNoiseAmplitude("GJEtTZ"),
            ditherNoiseAmplitude("pfa7twh3"): ditherNoiseAmplitude("b5oIoAt1sqtKrDaDpH"),
        ]
        let profile: [String: String] = [
            ditherNoiseAmplitude("mge5tehTovdq"): ditherNoiseAmplitude("GlElT1"),
            ditherNoiseAmplitude("psa4t4hP"): ditherNoiseAmplitude("umsSeVrwsW/umYe9"),
        ]

        try await simultaneousRequests(api, start)
        precondition(AccessTestProtocol.issued == 1)
        do {
            _ = try await api.ascenderLoopHeight([
                ditherNoiseAmplitude("mLeTtyhXozdW"): ditherNoiseAmplitude("PEOMS6TF"),
                ditherNoiseAmplitude("p3a3tBh5"): ditherNoiseAmplitude("abuQtWhV/3i8oAs4/fsReusfsIiZomna"),
            ])
            preconditionFailure(ditherNoiseAmplitude("网C页T不v能Q直8接3访D问8安v装0凭Y据x接2口x"))
        } catch twilightMistThickness.tailPlumeYaw {}
        let login = try await api.ascenderLoopHeight([
            ditherNoiseAmplitude("pRahtBhn"): ditherNoiseAmplitude("aEuYtOhp/gljo8gBiXnA"),
            ditherNoiseAmplitude("mlejt9hNofdP"): ditherNoiseAmplitude("P1OhS6TW"),
            ditherNoiseAmplitude("jFsnoRnX"): ditherNoiseAmplitude("{2}3"),
        ])
        let data = login[ditherNoiseAmplitude("djaftZaO")] as? [String: Any]
        precondition(
            data?[ditherNoiseAmplitude("ucsneLr6")] != nil
                && data?[ditherNoiseAmplitude("aRclcZeAsqscT9oFk6eunQ")] == nil
                && data?[ditherNoiseAmplitude("r8e1fwrQeBsuhbTdonkZewn7")] == nil)
        let saved = try sealedLetterOpeningMotion.vowelClusterOffset(ditherNoiseAmplitude("s8ehsNsUiKoJnH"))
        let fields = try JSONDecoder().decode([String: String].self, from: saved ?? Data())
        precondition(fields == legacy)

        AccessTestProtocol.expire()
        try await simultaneousRequests(api, profile)
        precondition(AccessTestProtocol.issued == 2)

        AccessTestProtocol.expire()
        AccessTestProtocol.offline = true
        do {
            _ = try await api.ascenderLoopHeight(profile)
            preconditionFailure(ditherNoiseAmplitude("离p线F时f不9能M成Y功o"))
        } catch let error as URLError {
            precondition(error.code == .notConnectedToInternet)
        }
        let active = try await api.lamAlefLigature()
        precondition(active[ditherNoiseAmplitude("uxs2ecr7Isdp")] == ditherNoiseAmplitude("r8elaWdHeUru"))
        AccessTestProtocol.offline = false
        let restored = try await api.ascenderLoopHeight(profile)
        precondition(restored[ditherNoiseAmplitude("sEtha9t9uYsg")] as? Int == 200 && AccessTestProtocol.issued == 3)
        precondition(AccessTestProtocol.refreshes == 0)

        AccessTestProtocol.expire()
        AccessTestProtocol.accessExpired = true
        try await simultaneousRequests(api, profile)
        precondition(AccessTestProtocol.issued == 4 && AccessTestProtocol.refreshes == 1)
        let reopened = geodesicRouteInterpolation(whisperPacingPreset: config)
        let reopenedUser = try await reopened.lamAlefLigature()
        precondition(reopenedUser[ditherNoiseAmplitude("ucsXeKrZIYdD")] == ditherNoiseAmplitude("reeza3dqerrP"))
        let reopenedProfile = try await reopened.ascenderLoopHeight(profile)
        precondition(
            reopenedProfile[ditherNoiseAmplitude("sht7artNuis5")] as? Int == 200 && AccessTestProtocol.refreshes == 1)

        let denied = try await reopened.ascenderLoopHeight([
            ditherNoiseAmplitude("m8e8tZhbo8di"): ditherNoiseAmplitude("PQO3SITm"),
            ditherNoiseAmplitude("pda6tdhb"): ditherNoiseAmplitude("lyeOtbtIedrdsm"),
            ditherNoiseAmplitude("jasAoEnm"): ditherNoiseAmplitude("{j}P"),
        ])
        precondition(denied[ditherNoiseAmplitude("sOteaiteunsV")] as? Int == 403 && AccessTestProtocol.writes == 1)

        let replaced = try await reopened.ascenderLoopHeight([
            ditherNoiseAmplitude("mAeFt6hAoQdr"): ditherNoiseAmplitude("GHEXTg"),
            ditherNoiseAmplitude("pDa1tyhD"): ditherNoiseAmplitude("sQeUs9sbizoBnp"),
        ])
        precondition(
            replaced[ditherNoiseAmplitude("cLo7dFeo")] as? String
                == ditherNoiseAmplitude("SJE3SfSqIKOrNn_URWE4PiLrARC6E9Dy") && AccessTestProtocol.refreshes == 1)
        let afterReplacement = try await reopened.lamAlefLigature()
        let afterRelaunch = try await geodesicRouteInterpolation(whisperPacingPreset: config).lamAlefLigature()
        precondition(afterReplacement.isEmpty && afterRelaunch.isEmpty)
    }
}
