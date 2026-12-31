import XCTest

final class EntryTests: XCTestCase {
    @MainActor
    func testSavedEmpty() throws {
        try checkSavedEmpty(arabic: false)
    }

    @MainActor
    func testSavedEmptyArabic() throws {
        try checkSavedEmpty(arabic: true)
    }

    @MainActor
    private func checkSavedEmpty(arabic: Bool) throws {
        let app = XCUIApplication()
        app.launchArguments = ["-AppleLanguages", arabic ? "(ar)" : "(en)",
                               "-AppleLocale", arabic ? "ar_SA" : "en_US"]
        app.launch()
        let browser = app.webViews.firstMatch
        guard browser.links[arabic ? "الرسائل" : "Letters"].waitForExistence(timeout: 18) else {
            throw XCTSkip("请使用已登录的 Doemet 专用模拟器检查收藏空状态")
        }
        // WKWebView 会将带 aria-pressed 的按钮映射为可切换控件。
        let controls = browser.descendants(matching: .any)
        let saved = controls[arabic ? "المحفوظات" : "Saved"].firstMatch
        let bookmark = controls[arabic ? "حفظ اللحظة" : "Save moment"].firstMatch
        XCTAssertTrue(bookmark.waitForExistence(timeout: 15))
        captureQA("Discover",app)
        XCTAssertTrue(saved.isHittable)
        saved.tap()
        // 只读验收，不修改账号原有的收藏。
        let empty = controls[arabic ? "لا توجد لحظات محفوظة" : "No saved moments"].firstMatch
        guard empty.waitForExistence(timeout: 8) else {
            if bookmark.exists { throw XCTSkip("当前账号已有收藏动态") }
            XCTFail("未显示收藏空状态")
            return
        }
        let back = browser.buttons[arabic ? "رجوع" : "Back"].firstMatch
        XCTAssertTrue(back.isHittable)
        XCTAssertFalse(browser.links[arabic ? "الرسائل" : "Letters"].exists)
        XCTAssertLessThan(abs(empty.frame.midX - app.frame.midX), 2)
        let capture = XCTAttachment(screenshot: app.screenshot())
        capture.name = arabic ? "s352-ar" : "s352-en"
        capture.lifetime = .keepAlways
        add(capture)
        if arabic {
            let edge = app.coordinate(withNormalizedOffset: CGVector(dx: 0.97, dy: 0.45))
            let end = app.coordinate(withNormalizedOffset: CGVector(dx: 0.17, dy: 0.45))
            edge.press(forDuration: 0.1, thenDragTo: end)
        } else {
            back.tap()
        }
        XCTAssertTrue(saved.waitForExistence(timeout: 5))
        XCTAssertTrue(bookmark.waitForExistence(timeout: 5))
    }

    @MainActor
    func testLetterPaper() throws {
        let app = XCUIApplication()
        app.launchArguments = ["-AppleLanguages", "(en)", "-AppleLocale", "en_US"]
        app.launch()
        let browser = app.webViews.firstMatch
        let letters = browser.links["Letters"]
        guard letters.waitForExistence(timeout: 12) else {
            throw XCTSkip("请使用已登录的 Doemet 专用模拟器检查信纸")
        }
        captureQA("Tabs",app)
        letters.tap()
        let write = browser.links["Write a letter"].firstMatch
        captureQA("Inbox",app)
        XCTAssertTrue(write.waitForExistence(timeout: 8))
        write.tap()
        let picker = browser.buttons.matching(NSPredicate(format: "label BEGINSWITH %@", "Classic")).firstMatch
        captureQA("Compose",app)
        XCTAssertTrue(picker.waitForExistence(timeout: 10))
        picker.tap()
        let play = browser.buttons["Play slideshow"]
        let pause = browser.buttons["Pause slideshow"]
        XCTAssertTrue(pause.waitForExistence(timeout: 5))
        captureQA("Paper",app)
        // 等待自动轮播，接下来用真实拖动检查左右吸附和手动暂停。
        let moon = browser.staticTexts["Moonlit post"]
        XCTAssertTrue(moon.waitForExistence(timeout: 7))
        let right = app.coordinate(withNormalizedOffset: CGVector(dx: 0.81, dy: 0.46))
        let left = app.coordinate(withNormalizedOffset: CGVector(dx: 0.19, dy: 0.46))
        right.press(forDuration: 0.1, thenDragTo: left)
        XCTAssertTrue(browser.staticTexts["Ocean letter"].waitForExistence(timeout: 3))
        XCTAssertTrue(play.exists)
        left.press(forDuration: 0.1, thenDragTo: right)
        XCTAssertTrue(moon.waitForExistence(timeout: 3))
        browser.buttons["Previous paper"].tap()
        XCTAssertTrue(browser.buttons["Use Classic"].waitForExistence(timeout: 3))
        browser.buttons["Previous paper"].tap()
        XCTAssertTrue(browser.staticTexts["Snowy window"].waitForExistence(timeout: 3))
        // 只预览，不购买或发送。取消后仍是原草稿。
        browser.buttons["Back"].firstMatch.tap()
        XCTAssertTrue(picker.waitForExistence(timeout: 4))
        let edge = app.coordinate(withNormalizedOffset: CGVector(dx: 0.025, dy: 0.46))
        edge.press(forDuration: 0.1, thenDragTo: right)
        XCTAssertTrue(letters.waitForExistence(timeout: 5))
    }

    @MainActor
    func testLetterPaperArabic() throws {
        let app = XCUIApplication()
        app.launchArguments = ["-AppleLanguages", "(ar)", "-AppleLocale", "ar_SA"]
        app.launch()
        let browser = app.webViews.firstMatch
        let letters = browser.links["الرسائل"]
        guard letters.waitForExistence(timeout: 12) else {
            throw XCTSkip("请使用已登录的阿拉伯语 Doemet 专用模拟器检查信纸")
        }
        letters.tap()
        let write = browser.links["كتابة رسالة"].firstMatch
        XCTAssertTrue(write.waitForExistence(timeout: 8))
        write.tap()
        let picker = browser.buttons.matching(NSPredicate(format: "label BEGINSWITH %@", "كلاسيكي")).firstMatch
        XCTAssertTrue(picker.waitForExistence(timeout: 10))
        picker.tap()
        let pause = browser.buttons["إيقاف العرض التلقائي"]
        XCTAssertTrue(pause.waitForExistence(timeout: 5))
        captureQA("Paper-AR",app)
        pause.tap()
        // 阿拉伯语中向右滑到下一张，右边缘向左滑为返回。
        let left = app.coordinate(withNormalizedOffset: CGVector(dx: 0.2, dy: 0.46))
        let right = app.coordinate(withNormalizedOffset: CGVector(dx: 0.8, dy: 0.46))
        left.press(forDuration: 0.1, thenDragTo: right)
        XCTAssertTrue(browser.staticTexts["بريد تحت ضوء القمر"].waitForExistence(timeout: 3))
        browser.buttons["رجوع"].firstMatch.tap()
        XCTAssertTrue(picker.waitForExistence(timeout: 4))
        let edge = app.coordinate(withNormalizedOffset: CGVector(dx: 0.975, dy: 0.46))
        edge.press(forDuration: 0.1, thenDragTo: left)
        XCTAssertTrue(letters.waitForExistence(timeout: 5))
    }

    @MainActor
    func testLiveCarousel() throws {
        try checkLiveCarousel(arabic: false)
    }

    @MainActor
    func testLiveCarouselArabic() throws {
        try checkLiveCarousel(arabic: true)
    }

    @MainActor
    private func checkLiveCarousel(arabic: Bool) throws {
        let app = XCUIApplication()
        app.launchArguments = ["-AppleLanguages", arabic ? "(ar)" : "(en)",
                               "-AppleLocale", arabic ? "ar_SA" : "en_US"]
        app.launch()
        let browser = app.webViews.firstMatch
        let live = browser.links[arabic ? "بث مباشر" : "Live"]
        guard live.waitForExistence(timeout: 12) else {
            throw XCTSkip("请使用已登录的 Doemet 专用模拟器检查直播轮播")
        }
        live.tap()
        let status = arabic ? "دردشة نشطة" : "Active chat"
        captureQA(arabic ? "Live-AR":"Live",app)
        let rooms = browser.links.matching(NSPredicate(format: "label CONTAINS %@", status))
        let first = rooms.element(boundBy: 0)
        let second = rooms.element(boundBy: 1)
        guard second.waitForExistence(timeout: 10) else {
            XCTFail("未找到两个可轮播的房间")
            return
        }
        // 以封面实际位置判断换页，不依赖具体房主或服务端排列。
        let center = app.frame.midX
        XCTAssertLessThan(abs(first.frame.midX - center), 16)
        let centered = NSPredicate { _, _ in abs(second.frame.midX - center) < 2 }
        let next = XCTNSPredicateExpectation(predicate: centered, object: second)
        XCTAssertEqual(XCTWaiter.wait(for: [next], timeout: 7), .completed)
        let leading = app.coordinate(withNormalizedOffset: CGVector(dx: arabic ? 0.85 : 0.15, dy: 0.4))
        let trailing = app.coordinate(withNormalizedOffset: CGVector(dx: arabic ? 0.15 : 0.85, dy: 0.4))
        leading.press(forDuration: 0.1, thenDragTo: trailing)
        XCTAssertLessThan(abs(first.frame.midX - center), 16)
        trailing.press(forDuration: 0.1, thenDragTo: leading)
        XCTAssertLessThan(abs(second.frame.midX - center), 2)
        second.tap()
        // 进房同步完成后才显示群聊输入栏，此时返回按钮已从加载页移到房间页。
        XCTAssertTrue(browser.textFields.firstMatch.waitForExistence(timeout: 10))
        let back = browser.buttons[arabic ? "رجوع" : "Back"].firstMatch
        captureQA(arabic ? "Room-AR":"Room",app)
        XCTAssertTrue(back.waitForExistence(timeout: 8))
        back.tap()
        XCTAssertTrue(live.waitForExistence(timeout: 5))
        XCTAssertLessThan(abs(second.frame.midX - center), 2)
    }

    @MainActor
    func testWorldPlaza() throws {
        let app = XCUIApplication()
        app.launchArguments = ["-AppleLanguages", "(en)", "-AppleLocale", "en_US"]
        app.launch()
        let browser = app.webViews.firstMatch
        let live = browser.links["Live"]
        guard live.waitForExistence(timeout: 12) else {
            throw XCTSkip("请使用已登录的 Doemet 专用模拟器检查广场")
        }
        live.tap()
        let plaza = browser.links.matching(NSPredicate(format: "label CONTAINS %@", "World plaza")).firstMatch
        XCTAssertTrue(plaza.waitForExistence(timeout: 8))
        plaza.tap()
        let pause = browser.buttons["Pause messages"]
        XCTAssertTrue(pause.waitForExistence(timeout: 8))
        let field = browser.textFields.firstMatch
        XCTAssertTrue(field.waitForExistence(timeout: 5))
        XCTAssertFalse(live.exists)
        captureQA("Plaza",app)
        pause.tap()
        let resume = browser.buttons["Resume messages"]
        XCTAssertTrue(resume.waitForExistence(timeout: 4))
        resume.tap()
        browser.buttons["Plaza messages"].tap()
        let back = browser.buttons["Back"].firstMatch
        XCTAssertTrue(back.waitForExistence(timeout: 5))
        captureQA("PlazaHistory",app)
        back.tap()
        // 仅核对输入和收键盘，不向正式广场发布内容。
        XCTAssertTrue(field.waitForExistence(timeout: 5))
        field.tap()
        field.typeText("A letter by the fire")
        let keyboard = app.keyboards.firstMatch
        XCTAssertTrue(keyboard.waitForExistence(timeout: 5))
        let send = browser.buttons["Send"]
        captureQA("PlazaKeyboard",app)
        XCTAssertTrue(send.isEnabled && send.isHittable)
        XCTAssertLessThanOrEqual(send.frame.maxX, app.frame.maxX)
        XCTAssertLessThanOrEqual(field.frame.maxY, keyboard.frame.minY + 1)
        browser.staticTexts["World plaza"].firstMatch.tap()
        XCTAssertTrue(keyboard.waitForNonExistence(timeout: 5))
        back.tap()
        XCTAssertTrue(live.waitForExistence(timeout: 5))
    }

    @MainActor
    func testEmailKeyboard() throws {
        let app = XCUIApplication()
        app.launchArguments = ["-AppleLanguages", "(en)", "-AppleLocale", "en_US"]
        app.launch()
        let browser = app.webViews.firstMatch
        XCTAssertTrue(browser.waitForExistence(timeout: 10))
        let welcome = browser.links["Get started"]
        let enter = browser.buttons["Continue"]
        let email = browser.buttons["Continue with email"]
        // 已同意协议时启动页会自动跳转，等待登录入口，避免读到刚消失的启动按钮。
        if !email.waitForExistence(timeout: 5) {
            if enter.exists && enter.isHittable { enter.tap() }
            if welcome.waitForExistence(timeout: 10) {
                welcome.tap()
                let agree = browser.buttons["Agree & continue"]
                XCTAssertTrue(agree.waitForExistence(timeout: 5))
                agree.tap()
            }
        }
        if !email.waitForExistence(timeout: 5) {
            throw XCTSkip("请使用已配置凭据、未登录的 Doemet 专用模拟器")
        }
        captureQA("LoginSE",app)
        let apple = browser.descendants(matching: .any)["Continue with Apple"].firstMatch
        if apple.exists && apple.isHittable {
            apple.tap()
            let cancel = browser.buttons["Cancel"].firstMatch
            if cancel.waitForExistence(timeout: 4) {
                captureQA("AppleSE",app)
                cancel.tap()
            }
        }
        email.tap()
        let input = browser.textFields.firstMatch
        XCTAssertTrue(input.waitForExistence(timeout: 5))
        input.tap()
        input.typeText("keyboard@example.invalid")
        let keyboard = app.keyboards.firstMatch
        XCTAssertTrue(keyboard.waitForExistence(timeout: 5))
        captureQA("EmailKeyboardSE",app)
        XCTAssertTrue(enter.isHittable)
        XCTAssertLessThanOrEqual(enter.frame.maxY, keyboard.frame.minY + 1)
        browser.staticTexts["Your email."].firstMatch.tap()
        XCTAssertTrue(keyboard.waitForNonExistence(timeout: 4))
        XCTAssertTrue(enter.isHittable)
    }

    // 截图只保存在本轮测试附件，测试时不提交订单、消息和账号变更。
    @MainActor
    private func captureQA(_ label: String, _ app: XCUIApplication) {
        RunLoop.current.run(until: Date(timeIntervalSinceNow: 0.48))
        let file = XCTAttachment(screenshot: app.screenshot())
        file.name = label
        file.lifetime = .keepAlways
        add(file)
    }

    @MainActor
    func testQAReview() throws {
        let app = XCUIApplication()
        app.launchArguments = ["-AppleLanguages", "(en)", "-AppleLocale", "en_US"]
        app.launch()
        let web = app.webViews.firstMatch
        let profile = web.links["Profile"].firstMatch
        XCTAssertTrue(profile.waitForExistence(timeout: 18))
        profile.tap()
        let wallet = web.links.matching(NSPredicate(format: "label CONTAINS %@", "Wallet")).firstMatch
        XCTAssertTrue(wallet.waitForExistence(timeout: 10))
        captureQA("Profile", app)
        let back = web.buttons["Back"].firstMatch
        wallet.tap()
        XCTAssertTrue(back.waitForExistence(timeout: 8))
        _ = web.staticTexts["135"].firstMatch.waitForExistence(timeout: 6)
        captureQA("Wallet",app)
        back.tap()
        let settings = web.links["Settings"]
        XCTAssertTrue(settings.waitForExistence(timeout: 8))
        for i in 1...3 {
            settings.tap()
            XCTAssertTrue(back.waitForExistence(timeout: 8))
            captureQA("Settings-\(i)",app)
            back.tap()
            XCTAssertTrue(settings.waitForExistence(timeout: 6))
        }
        let live = web.links["Live"]
        live.tap()
        let host = web.links["Go live"].firstMatch
        XCTAssertTrue(host.waitForExistence(timeout: 8))
        host.tap()
        XCTAssertTrue(back.waitForExistence(timeout: 6))
        captureQA("Host",app)
        back.tap()
    }

    @MainActor
    func testQACleanLaunch() throws {
        let app = XCUIApplication()
        app.launchArguments = ["-AppleLanguages", "(en)", "-AppleLocale", "en_US"]
        app.launch()
        let web = app.webViews.firstMatch
        let start = web.buttons["Continue"].firstMatch
        guard start.waitForExistence(timeout: 14) else {
            captureQA("Clean-Start",app)
            XCTFail("未进入启动页")
            return
        }
        captureQA("Clean-Start",app)
        start.tap()
        let retry = web.buttons["Try again"].firstMatch
        if retry.waitForExistence(timeout: 5) {
            captureQA("Clean-Error",app)
            retry.tap()
            captureQA("Clean-Retry",app)
        }
        captureQA("Clean-Result",app)
        XCTAssertTrue(web.links["Get started"].firstMatch.waitForExistence(timeout: 6), "首次安装点击继续应可进入欢迎流程")
    }
    @MainActor
    func testQASettings() throws {
        let app = XCUIApplication()
        app.launchArguments = ["-AppleLanguages", "(en)", "-AppleLocale", "en_US"]
        app.launch()
        let web = app.webViews.firstMatch
        let profile = web.links["Profile"].firstMatch
        XCTAssertTrue(profile.waitForExistence(timeout: 22))
        profile.tap()
        let settings = web.links["Settings"]
        XCTAssertTrue(settings.waitForExistence(timeout: 10))
        settings.tap()
        let back = web.buttons["Back"].firstMatch
        for (label, art) in [("Privacy policy","Privacy"),("Terms of service","Terms"),("Blocked users","Blocked"),("My reports","Reports"),("Delete account","Delete")] {
            let item = web.links[label].firstMatch
            XCTAssertTrue(item.waitForExistence(timeout: 8))
            item.tap()
            let exit = (art == "Terms" || art == "Privacy") ? web.buttons["I Know"].firstMatch : back
            XCTAssertTrue(exit.waitForExistence(timeout: 8))
            captureQA(art,app)
            exit.tap()
        }
        let support = web.links.matching(NSPredicate(format: "label CONTAINS %@", "Contact support")).firstMatch
        XCTAssertTrue(support.waitForExistence(timeout: 8))
        captureQA("SupportBefore",app)
        support.tap()
        captureQA("SupportAfter",app)
        if app.state == .runningForeground && back.exists {
            back.tap()
            let discover = web.links["Discover"]
            XCTAssertTrue(discover.waitForExistence(timeout: 8))
            discover.tap()
            let options = web.buttons["Safety options"].firstMatch
            XCTAssertTrue(options.waitForExistence(timeout: 10))
            options.tap()
            let report = web.buttons["Report content"]
            XCTAssertTrue(report.waitForExistence(timeout: 6))
            captureQA("Safety",app)
            report.tap()
            captureQA("ReportForm",app)
        }
    }
    @MainActor
    func testQALiveList() throws {
        let app = XCUIApplication()
        app.launchArguments = ["-AppleLanguages","(en)","-AppleLocale","en_US"]
        app.launch()
        let web = app.webViews.firstMatch
        let live = web.links["Live"]
        XCTAssertTrue(live.waitForExistence(timeout: 18))
        live.tap()
        let card = web.links.matching(NSPredicate(format: "label CONTAINS %@", "Active chat")).firstMatch
        XCTAssertTrue(card.waitForExistence(timeout: 12))
        RunLoop.current.run(until: Date(timeIntervalSinceNow: 1.7))
        captureQA("LiveList",app)
    }
    @MainActor
    func testQALiveReady() throws {
        let app = XCUIApplication()
        app.launchArguments = ["-AppleLanguages","(en)","-AppleLocale","en_US"]
        app.launch()
        let web = app.webViews.firstMatch
        let live = web.links["Live"]
        XCTAssertTrue(live.waitForExistence(timeout: 18))
        let bookmark = web.descendants(matching: .any)["Save moment"].firstMatch
        XCTAssertTrue(bookmark.waitForExistence(timeout: 18))
        live.tap()
        let card = web.links.matching(NSPredicate(format: "label CONTAINS %@", "Active chat")).firstMatch
        XCTAssertTrue(card.waitForExistence(timeout: 12))
        RunLoop.current.run(until: Date(timeIntervalSinceNow: 1.7))
        captureQA("LiveReady",app)
    }
}
