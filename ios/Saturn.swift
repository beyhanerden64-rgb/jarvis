import SwiftUI
import AVFoundation
import Speech
import AppIntents
import Network
import UserNotifications

enum Request: String {
    case clock = "Saat kaç", status = "Cihaz durumu", focus = "Odak 25 dakika"
    case cancel = "Odağı iptal et", stop = "Dur"
    static func parse(_ s: String) -> Self? {
        let tr = Locale(identifier: "tr_TR")
        func clean(_ text: String) -> String {
            text.lowercased(with: tr).folding(options: [.diacriticInsensitive], locale: tr)
                .replacingOccurrences(of: "ı", with: "i")
                .split(whereSeparator: { !$0.isLetter && !$0.isNumber }).joined(separator: " ")
        }
        let key = clean(s).replacingOccurrences(of: "^(hey )?(saturn|ayse) ", with: "", options: .regularExpression)
        return ([Self.clock, .status, .focus, .cancel, .stop]).first { clean($0.rawValue) == key }
    }
}

struct LocalTimeIntent: AppIntent {
    static var title: LocalizedStringResource = "Saturn ile saati öğren"
    static var authenticationPolicy: IntentAuthenticationPolicy = .alwaysAllowed
    func perform() async throws -> some IntentResult & ProvidesDialog {
        let t = Date.now.formatted(date: .omitted, time: .shortened)
        return .result(dialog: "Saat \(t).")
    }
}

struct SaturnShortcuts: AppShortcutsProvider {
    static var appShortcuts: [AppShortcut] {
        AppShortcut(intent: LocalTimeIntent(), phrases: ["\(.applicationName) ile saati öğren"],
                    shortTitle: "Saat kaç", systemImageName: "clock")
    }
}

@MainActor final class Console: ObservableObject {
    @Published var line = ""
    @Published var result = "Komutunu yaz veya dinlemeyi başlat."
    @Published var route = "Ses yolu okunuyor"
    @Published var network = "Ağ ölçülüyor"
    @Published var listening = false
    @Published var working = false
    @Published var progress = "Odak kapalı"
    let session = AVAudioSession.sharedInstance()
    let speaker = AVSpeechSynthesizer()
    let monitor = NWPathMonitor()
    let engine = AVAudioEngine()
    var recognizer: SFSpeechRecognizer?
    var input: SFSpeechAudioBufferRecognitionRequest?
    var task: SFSpeechRecognitionTask?
    var tapped = false, counter = 0
    private var audioActive = false
    private var pendingFocusID: String?
    let notify = UNUserNotificationCenter.current()
    let timerKey = "saturn.focus.v1"
    private let timerIDKey = "saturn.focus.notificationID.v2"

    init() {
        speaker.usesApplicationAudioSession = false
        monitor.pathUpdateHandler = { [weak self] path in
            let status = path.status != .satisfied ? "Ağ yok" : path.usesInterfaceType(.wifi) ? "Wi-Fi" : path.usesInterfaceType(.cellular) ? "Mobil veri" : "Bağlantı var"
            Task { @MainActor in self?.network = status }
        }
        monitor.start(queue: DispatchQueue(label: "saturn.network"))
        update()
    }
    func update() {
        route = session.currentRoute.outputs.map { $0.portType.rawValue }.joined(separator: ", ")
        if route.isEmpty { route = "Çıkış ölçülemedi" }
        let end = UserDefaults.standard.double(forKey: timerKey)
        let left = Int(ceil(end - Date().timeIntervalSince1970))
        progress = left > 0 ? String(format: "Odak %02d:%02d", left/60, left%60) : end > 0 ? "Süre doldu" : "Odak kapalı"
    }
    func stop() {
        counter += 1
        if let id = pendingFocusID {
            notify.removePendingNotificationRequests(withIdentifiers: [id])
            pendingFocusID = nil
        }
        if tapped { engine.inputNode.removeTap(onBus: 0); tapped = false }
        engine.stop()
        input?.endAudio(); task?.cancel(); task = nil; input = nil
        speaker.stopSpeaking(at: .immediate)
        if audioActive {
            try? session.setActive(false, options: .notifyOthersOnDeactivation)
            audioActive = false
        }
        listening = false; working = false
    }
    func listen() async {
        guard !working && !listening else { return }
        stop(); working = true
        let ticket = counter
        result = "İzinler kontrol ediliyor…"
        let audio = await AVAudioApplication.requestRecordPermission()
        guard ticket == counter else { return }
        guard audio else { result = "Mikrofon izni kapalı."; stop(); return }
        let consent: SFSpeechRecognizerAuthorizationStatus = await withCheckedContinuation { continuation in
            SFSpeechRecognizer.requestAuthorization { value in continuation.resume(returning: value) }
        }
        guard ticket == counter else { return }
        guard consent == .authorized else { result = "Konuşma tanıma izni kapalı."; stop(); return }
        recognizer = SFSpeechRecognizer(locale: Locale(identifier: "tr-TR"))
        guard let recognizer, recognizer.isAvailable, recognizer.supportsOnDeviceRecognition else {
            result = "Cihazda Türkçe tanıma hazır değil. Yazı modunu kullan."; stop(); return
        }
        do {
            try session.setCategory(.playAndRecord, mode: .measurement, options: [.allowBluetooth, .defaultToSpeaker])
            try session.setActive(true)
            audioActive = true
            let req = SFSpeechAudioBufferRecognitionRequest()
            req.requiresOnDeviceRecognition = true
            req.shouldReportPartialResults = true
            req.contextualStrings = ["Satürn", "Odak 25 dakika", "Cihaz durumu"]
            input = req
            let node = engine.inputNode, format = node.outputFormat(forBus: 0)
            guard format.channelCount > 0 && format.sampleRate > 0 else { result = "Ses girişi yok."; stop(); return }
            line = ""
            task = recognizer.recognitionTask(with: req) { [weak self] response, error in
                let text = response?.bestTranscription.formattedString
                let final = response?.isFinal == true, failed = error != nil
                Task { @MainActor in
                    guard let self, self.counter == ticket else { return }
                    if let text { self.line = text }
                    if failed || final {
                        self.stop()
                        self.result = failed ? "Dinleme kesildi. Yazıyı kontrol et." : "Metni kontrol edip çalıştır."
                    }
                }
            }
            node.installTap(onBus: 0, bufferSize: 1024, format: format) { buffer, _ in req.append(buffer) }
            tapped = true; engine.prepare(); try engine.start()
            listening = true; working = false; result = "Dinleniyor · en fazla 20 saniye"
            Task { [weak self] in
                try? await Task.sleep(nanoseconds: 20_000_000_000)
                guard let self, self.counter == ticket else { return }
                self.stop(); self.result = "Süre doldu. Metni kontrol et."
            }
        } catch { stop(); result = "Ses girişi başlatılamadı." }
    }
    func run() async {
        guard !working else { return }
        stop()
        guard let command = Request.parse(line) else { result = "Bu komut yerel listede yok. İşlem yapılmadı."; return }
        switch command {
        case .clock: result = Date.now.formatted(date: .omitted, time: .shortened)
        case .status: update(); result = network + " · " + route + (ProcessInfo.processInfo.isLowPowerModeEnabled ? " · Düşük güç" : "")
        case .stop: result = "Ses durdu."
        case .cancel:
            let activeID = UserDefaults.standard.string(forKey: timerIDKey) ?? timerKey
            notify.removePendingNotificationRequests(withIdentifiers: [activeID])
            UserDefaults.standard.removeObject(forKey: timerIDKey)
            UserDefaults.standard.removeObject(forKey: timerKey); update(); result = "Odak iptal edildi."
        case .focus:
            if UserDefaults.standard.double(forKey: timerKey) > Date().timeIntervalSince1970 { result = "Odak zaten açık."; return }
            working = true; let ticket = counter
            // Her girişimin ayrı kimliği: iptal edilmiş eski istek yeni odağı silemez.
            let requestID = timerKey + "." + UUID().uuidString
            pendingFocusID = requestID
            defer {
                if pendingFocusID == requestID { pendingFocusID = nil }
                if ticket == counter { working = false }
            }
            do {
                let allowed = try await notify.requestAuthorization(options: [.alert, .sound])
                guard ticket == counter else { return }
                guard allowed else { result = "Bildirim izni kapalı. Odak başlatılmadı."; return }
                let note = UNMutableNotificationContent()
                note.title = "Saturn"; note.body = "Odak süresi doldu."; note.sound = .default
                let trigger = UNTimeIntervalNotificationTrigger(timeInterval: 1500, repeats: false)
                try await notify.add(UNNotificationRequest(identifier: requestID, content: note, trigger: trigger))
                guard ticket == counter else { notify.removePendingNotificationRequests(withIdentifiers: [requestID]); return }
                let pending = await notify.pendingNotificationRequests()
                guard ticket == counter else { notify.removePendingNotificationRequests(withIdentifiers: [requestID]); return }
                guard let match = pending.first(where: { $0.identifier == requestID }),
                      let end = (match.trigger as? UNTimeIntervalNotificationTrigger)?.nextTriggerDate() else {
                    notify.removePendingNotificationRequests(withIdentifiers: [requestID]); result = "Zamanlama doğrulanamadı."; return
                }
                UserDefaults.standard.set(requestID, forKey: timerIDKey)
                UserDefaults.standard.set(end.timeIntervalSince1970, forKey: timerKey)
                result = "Odak zamanlandı. Bildirim teslimi bekleniyor."; update()
            } catch {
                notify.removePendingNotificationRequests(withIdentifiers: [requestID])
                if ticket == counter { result = "Bildirim zamanlanamadı." }
            }
        }
    }
    func speak() {
        stop()
        let u = AVSpeechUtterance(string: result)
        u.voice = AVSpeechSynthesisVoice(language: "tr-TR")
        speaker.speak(u)
    }
}

struct Dashboard: View {
    @StateObject var box = Console()
    @Environment(\.scenePhase) var state
    var body: some View {
        NavigationStack {
            List {
                Section("Yerel oturum") {
                    Label(box.network, systemImage: "network")
                    Label(box.route, systemImage: "speaker.wave.2")
                    Label(box.progress, systemImage: "timer")
                }
                Section("Ses ve yazı") {
                    TextField("Saat kaç", text: $box.line, axis: .vertical)
                    Button(box.listening ? "Dinleniyor…" : "Dinle") { Task { await box.listen() } }
                        .disabled(box.listening || box.working)
                    Button("Çalıştır") { Task { await box.run() } }.disabled(box.listening || box.working)
                    Button("Sesi ve dinlemeyi durdur", role: .destructive) { box.stop(); box.result = "Durduruldu." }
                    Text(box.result)
                    Button("Yanıtı oku") { box.speak() }.disabled(box.listening || box.working)
                }
                Section("Komut seç") {
                    ForEach(["Saat kaç","Cihaz durumu","Odak 25 dakika","Odağı iptal et","Dur"], id: \.self) { c in
                        Button(c) { box.line = c }
                    }
                    Link("Saturn web sürümünü aç", destination: URL(string:"https://beyhanerden64-rgb.github.io/jarvis/")!)
                }
            }.navigationTitle("Saturn")
        }
        .onReceive(Timer.publish(every: 1, on: .main, in: .common).autoconnect()) { _ in box.update() }
        .onReceive(NotificationCenter.default.publisher(for: AVAudioSession.interruptionNotification)) { _ in
            box.stop(); box.result = "Ses oturumu kesildi."
        }
        .onReceive(NotificationCenter.default.publisher(for: AVAudioSession.routeChangeNotification)) { n in
            if let raw = n.userInfo?[AVAudioSessionRouteChangeReasonKey] as? UInt,
               raw == AVAudioSession.RouteChangeReason.oldDeviceUnavailable.rawValue {
                box.stop(); box.result = "Ses cihazı ayrıldı."
            }
            box.update()
        }
        .onChange(of: state) { _, value in
            if value == .background { box.stop(); box.line = ""; box.result = "Oturum beklemede." }
        }
        .task {
            #if targetEnvironment(simulator)
            if CommandLine.arguments.contains("--check") {
                precondition(Request.parse("Hey Satürn, saat kaç?") == .clock)
                precondition(Request.parse("odak 25 dakika") == .focus)
                precondition(Request.parse("dosya sil") == nil && Request.parse("odak başlatma") == nil)
                precondition(Request.parse("Satürn, odağı iptal et!") == .cancel)
                precondition(Request.parse("Dur!") == .stop && Request.parse("Durdurma!") == nil)
                box.line = "Cihaz durumu"; await box.run()
                precondition(!box.result.isEmpty && !box.route.isEmpty)
                box.line = "Saat kaç"; await box.run()
                precondition(!box.result.isEmpty && box.result != "Bu komut yerel listede yok. İşlem yapılmadı.")
                box.line = "Odağı iptal et"; await box.run()
                precondition(box.result == "Odak iptal edildi." && box.progress == "Odak kapalı")
                box.line = "Dur"; await box.run()
                precondition(!box.listening && !box.working)
                let url = FileManager.default.urls(for: .documentDirectory, in: .userDomainMask)[0]
                try! "passed".write(to: url.appendingPathComponent("smoke.txt"), atomically: true, encoding: .utf8)
            }
            #endif
        }
    }
}

@main struct SaturnApp: App {
    var body: some Scene { WindowGroup { Dashboard() } }
}
