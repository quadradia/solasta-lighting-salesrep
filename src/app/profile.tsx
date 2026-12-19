import { useQueryClient } from '@tanstack/react-query'
import { router } from 'expo-router'
import { Text } from 'react-native'
import { useAuth } from '../auth/authContext'
import { formatDate, formatPercent } from '../core/format'
import { queryKeys, useProfile } from '../core/queries'
import { queryPersister } from '../storage/queryCache'
import { Button, Card, ErrorView, Loading, Row, Screen, SectionTitle, styles } from '../ui/components'

export default function ProfileScreen() {
  const auth = useAuth()
  const profile = useProfile()
  const queryClient = useQueryClient()
  const data = profile.data

  const signOut = async () => {
    // Nothing of this rep's stays on a shared phone.
    queryClient.removeQueries({ queryKey: queryKeys.all })
    await queryPersister.removeClient()
    await auth.signOut()
    router.replace('/sign-in')
  }

  return (
    <Screen refreshing={profile.isRefetching} onRefresh={() => void profile.refetch()}>
      {profile.isPending ? <Loading /> : null}
      {profile.error && !data ? <ErrorView error={profile.error} onRetry={() => void profile.refetch()} /> : null}
      {data ? (
        <>
          <Card>
            <Text style={styles.title}>{`${data.firstName} ${data.lastName}`.trim()}</Text>
            {data.email ? <Row label="Email" value={data.email} /> : null}
            {data.phoneMobile ? <Row label="Phone" value={data.phoneMobile} /> : null}
            <Row label="Type" value={data.workerType} />
            {data.companyName ? <Row label="Company" value={data.companyName} /> : null}
          </Card>
          {!data.isSalesRep ? <Text style={styles.subtitle}>You are not set up as a sales rep yet. Ask the office if that is wrong.</Text> : null}
          {data.agreements.length > 0 ? <SectionTitle>Your agreements</SectionTitle> : null}
          {data.agreements.map((agreement) => (
            <Card key={agreement.proxy}>
              <Text style={styles.title}>{agreement.title}</Text>
              {agreement.rate !== null && agreement.rate !== undefined && agreement.agreementKind === 'SalesCommission' ? (
                <Row label="Commission" value={formatPercent(agreement.rate)} />
              ) : null}
              {agreement.bonusPercent ? <Row label="Bonus above floor" value={formatPercent(agreement.bonusPercent)} /> : null}
              {agreement.aboveRetailPercent ? <Row label="Bonus above retail" value={formatPercent(agreement.aboveRetailPercent)} /> : null}
              <Row label="In effect from" value={formatDate(agreement.effectiveFrom)} />
              {agreement.effectiveTo ? <Row label="Ends" value={formatDate(agreement.effectiveTo)} /> : null}
            </Card>
          ))}
        </>
      ) : null}
      <Button title="Sign out" variant="secondary" onPress={() => void signOut()} />
      {auth.user?.email && !data ? <Text style={styles.subtitle}>Signed in as {auth.user.email}</Text> : null}
    </Screen>
  )
}
