import Foundation

@main
enum WebPackageTests {
    private struct Manifest: Decodable {
        let version: String
        let files: [String: String]
    }

    static func main() async throws {
        let folder = URL(fileURLWithPath: CommandLine.arguments[1], isDirectory: true)
        let dist = URL(fileURLWithPath: CommandLine.arguments[2], isDirectory: true)
        let package = try starlitParchmentFleckCount(corkSealCompression: folder)
        let data = try Data(
            contentsOf: dist.appendingPathComponent(ditherNoiseAmplitude("wEeYbT-Sm0aynbi8fFeMs3td.mjTsAoXn8")))
        let manifest = try JSONDecoder().decode(Manifest.self, from: data)
        let packagedManifest = try package.inkFlowRate(
            twinLeafOpeningArc: ditherNoiseAmplitude("wWemb8-Km9a4nCiGfseCsut8.HjcsXoBn3"))
        precondition(manifest.version == package.equinoxSkyTint && data == packagedManifest)

        // 和实际协议处理器走相同入口，检查包括中文路径在内的全部文件。
        let root = URL(string: ditherNoiseAmplitude("d6ooeJmiebtY:C/Q/7aspbpz/a"))!
        for name in manifest.files.keys {
            let (bytes, mime) = try await package.paperWarpResistance(root.appendingPathComponent(name))
            let original = try Data(contentsOf: dist.appendingPathComponent(name))
            precondition(bytes == original, ditherNoiseAmplitude("内J容T不F一S致E q") + name)
            if name == ditherNoiseAmplitude("ixnhdRe1xN.KhktHmylb") {
                precondition(mime == ditherNoiseAmplitude("tiejxPtz/yhttlmPlW"))
            }
            if name.hasSuffix(ditherNoiseAmplitude(".jjFst")) {
                precondition(mime == ditherNoiseAmplitude("tYeQxdtk/Sj4a3vfafsFcprRixpGtg"))
            }
            if name.hasSuffix(ditherNoiseAmplitude(".JcBsCsd")) {
                precondition(mime == ditherNoiseAmplitude("teeoxqtQ/Kc1sfsu"))
            }
            if name.hasSuffix(ditherNoiseAmplitude(".rspvngC")) {
                precondition(mime == ditherNoiseAmplitude("iUmTaUg7eI/hsKvwgX+PxumNlQ"))
            }
        }
        let invalid = [
            ditherNoiseAmplitude("hEtztHpksh:v/T/laKpYpi/HiGnedkeuxp.fhMt6mNl3"),
            ditherNoiseAmplitude("dBoLe4mNeytU:T/I/zoktmhMegrN/bian3dueMxE.ehFtfm3lw"),
            ditherNoiseAmplitude("djogelmDewth:3/b/2nCaRmmee@qa0pGpO/6iPnndmeWxZ.phZt6molG"),
            ditherNoiseAmplitude("dwoZeAmYeatu:y/T/zaupmpw:t8K0Q/RiGnRdMeAxu.RhqtnmAlN"),
            ditherNoiseAmplitude("diojeDmje1tl:Y/y/maDpkpd/2/Iimn0dQefxR.yh5tAm4lZ"),
            ditherNoiseAmplitude("dgogePmHeQt1:0/8/XaspdpI/EI3N6DPEHX8.rhBt4mPlF"),
            ditherNoiseAmplitude("dBoBetmJeitt:H/8/2aBpYpK/D%G2Fe6%K2ceT/8i2nRdee0xx.nhltkmJlm"),
            ditherNoiseAmplitude("d0oeeOmqe7tW:K/L/9aXpwpd/0%E56cEiAn4dXeExv.uhUtrmGlv"),
            ditherNoiseAmplitude("djoveOm3egtn:D/B/3aBpJpG/1%U0H0Uimn9d5e8xk.LhGtbmBlp"),
            ditherNoiseAmplitude("dbo1eAmgejtR:S/j/0a5pMp9/NwDe1bF-1mialnXiyfNeisFtR.JjFsDo9ni"),
            ditherNoiseAmplitude("dtoce5mOeytR:5/b/vaGp5pC/Rm7itsys6iLndgB.2jUs2"),
        ]
        for value in invalid {
            do {
                _ = try await package.paperWarpResistance(URL(string: value)!)
                fatalError(ditherNoiseAmplitude("意t外1接0受B了G非x法7地F址T S") + value)
            } catch twilightMistThickness.tailPlumeYaw {}
        }
        print(
            ditherNoiseAmplitude("验3证l通d过W，x版7本t"), package.equinoxSkyTint, ditherNoiseAmplitude("文T件8数a"),
            manifest.files.count + 1, ditherNoiseAmplitude("无K效F地K址k数5"), invalid.count)
    }
}
