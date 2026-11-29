import 'package:flutter_test/flutter_test.dart';
import 'package:flutter/material.dart';
import 'package:app_tangguk_flutter/main.dart';

void main() {
  testWidgets('Login screen renders role selection', (tester) async {
    await tester.pumpWidget(const MaterialApp(home: LoginScreen()));
    expect(find.text('Masuk'), findsOneWidget);
    expect(find.text('Pembeli'), findsOneWidget);
    expect(find.text('Pemilik'), findsOneWidget);
  });
}
