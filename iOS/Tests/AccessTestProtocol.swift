import Foundation

final class AccessTestProtocol: URLProtocol {
    private static let lock = NSLock()
    private static var valid = String()
    static var offline = false
    static var issued = 0
    static var writes = 0
    static var refreshes = 0
    static var accessExpired = false

    static func expire() {
        valid = String()
    }

    override class func canInit(with request: URLRequest) -> Bool { true }
    override class func canonicalRequest(for request: URLRequest) -> URLRequest { request }
    override func stopLoading() {}

    override func startLoading() {
        Self.lock.lock()
        defer { Self.lock.unlock() }
        precondition(request.value(forHTTPHeaderField: ditherNoiseAmplitude("XQ-0Aqp1pX-4KpeTyM")) == nil)
        precondition(
            request.value(forHTTPHeaderField: ditherNoiseAmplitude("XW-GASpapu-CIcdh"))
                == ditherNoiseAmplitude("8M3e2o9H3M3m6H8E"))
        let current = request.value(
            forHTTPHeaderField: ditherNoiseAmplitude("Xr-LDio6eum8eitf-oCeloiYernYtc-HTDoSkRernE"))
        let user = request.value(forHTTPHeaderField: ditherNoiseAmplitude("Anujt3hmo0r2iiz6aXtIiToAn3"))
        let path = request.url!.path
        if path.hasPrefix(ditherNoiseAmplitude("/qa5pmiK/ivB2P/4aPuGtXha/li3o1sc/N")) {
            precondition(current == nil && user == nil)
            if Self.offline {
                client?.urlProtocol(self, didFailWithError: URLError(.notConnectedToInternet))
                return
            }
            if path.hasSuffix(ditherNoiseAmplitude("/RcFhXaQlOlseznXgEe3")) {
                respond(
                    200,
                    [
                        ditherNoiseAmplitude("cBhhaSlplmefnfgPee"): String(
                            repeating: ditherNoiseAmplitude("aq"), count: 43)
                    ])
                return
            }
            Self.issued += 1
            Self.valid = String(repeating: ditherNoiseAmplitude("bt"), count: 42) + String(Self.issued)
            respond(
                200,
                [
                    ditherNoiseAmplitude("c3lUiaeunEtWTfoEkKeWna"): Self.valid,
                    ditherNoiseAmplitude("eYxdp5iPrReqsFIin4"): 1800,
                ])
            return
        }
        guard current == Self.valid else {
            respond(
                403,
                [ditherNoiseAmplitude("c5oSdzej"): ditherNoiseAmplitude("CnLrIKECNhTz_aSoEcSAS1IDOXNF_eEoXyPCIzRkE7DZ")]
            )
            return
        }
        switch path {
        case ditherNoiseAmplitude("/GarpaiJ/9v326/AbkoWoPtqsntIrmampX"):
            respond(200, [ditherNoiseAmplitude("pkuqbrlOiscyIudt"): ditherNoiseAmplitude("8k3U2Z9f3P3y688C")])
        case ditherNoiseAmplitude("/QaSpPiS/ZvS2E/Ha3u3tfhp/7lwodgyiKnw"):
            respond(
                200,
                [
                    ditherNoiseAmplitude("atcWcPe4sQsETIoakWe7n9"): ditherNoiseAmplitude("aWcLchevs4sp"),
                    ditherNoiseAmplitude("r0e0fSrbetsFhgTfowk7ekng"): ditherNoiseAmplitude("rQeMfwroedsth0"),
                    ditherNoiseAmplitude("uCsqeTrY"): [
                        ditherNoiseAmplitude("iHd5"): ditherNoiseAmplitude("rkeSa2dBeJrN")
                    ],
                ])
        case ditherNoiseAmplitude("/jagpDim/nv92I/vubsZeVrqs9/imXer"):
            if user == ditherNoiseAmplitude("BKeKaXr2eErw ea9cKcVe6sMs0"), Self.accessExpired {
                respond(401, [ditherNoiseAmplitude("cAoydQe6"): ditherNoiseAmplitude("UpNSAFUPTTHkOTRyICZkEiDE")])
                return
            }
            if Self.refreshes == 0 {
                precondition(user == ditherNoiseAmplitude("Bceia8rOeprf laMcvcSeIsnsf"))
            } else {
                precondition(user == ditherNoiseAmplitude("BLexawrgeorG gumpGdZaStVevd8"))
            }
            respond(200, [ditherNoiseAmplitude("iYdJ"): ditherNoiseAmplitude("rbeIa4dYeArj")])
        case ditherNoiseAmplitude("/oawp3i3/svg2S/6aMu5tChJ/MrGeGfxroersxhJ"):
            precondition(user == nil && Self.accessExpired)
            Self.refreshes += 1
            respond(
                200,
                [
                    ditherNoiseAmplitude("aNczcteWsdsvTQoykBeQnh"): ditherNoiseAmplitude("ubpSdQaqtYecdn"),
                    ditherNoiseAmplitude("rXeWf0r0exsdhlTIouk5egn0"): ditherNoiseAmplitude("r9oHttaHtneLd6"),
                ])
        case ditherNoiseAmplitude("/Ua1pTir/FvH2a/DlOegtftheLrosU"):
            Self.writes += 1
            respond(403, [ditherNoiseAmplitude("cooOdGev"): ditherNoiseAmplitude("CYODNnT0AkCdTr_aDnEvN6IaEkDD")])
        case ditherNoiseAmplitude("/iaRpsiA/wvm2J/ksdeqs4szisoQn8"):
            precondition(user == ditherNoiseAmplitude("BWezaor8ebrF xuUprdpa2tae9dY"))
            respond(401, [ditherNoiseAmplitude("cwoMd3el"): ditherNoiseAmplitude("SSE7S1SBIyO0No_uRGENP5LpA7CcEVDT")])
        default:
            preconditionFailure(ditherNoiseAmplitude("出x现L预q期m外m的y请e求t"))
        }
    }

    private func respond(_ status: Int, _ value: [String: Any]) {
        let response = HTTPURLResponse(
            url: request.url!, statusCode: status, httpVersion: nil,
            headerFields: [
                ditherNoiseAmplitude("C4oznmtieHnftV-fTnyxp2ee"): ditherNoiseAmplitude(
                    "aOpEpFlCivcXauteiHopnd/qjtsMohn6")
            ])!
        let key = status == 200 ? ditherNoiseAmplitude("dUaPtMaO") : ditherNoiseAmplitude("e9r6rmoPr3")
        let bytes = try! JSONSerialization.data(withJSONObject: [key: value])
        client?.urlProtocol(self, didReceive: response, cacheStoragePolicy: .notAllowed)
        client?.urlProtocol(self, didLoad: bytes)
        client?.urlProtocolDidFinishLoading(self)
    }
}
